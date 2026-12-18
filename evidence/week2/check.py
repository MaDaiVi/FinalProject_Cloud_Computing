"""Run from AWS CloudShell in the student's Learner Lab. Python 3 + boto3."""
import json, time, zipfile, io, datetime, uuid, urllib.request, urllib.error
import boto3
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest

REGION = 'us-east-1'
ACCOUNT = '923441810848'
BUCKET = 'classroom-twin-w1'
TAGS = dict(Project='ClassroomDigitalTwin', Owner='24110007')
DEV = ['Classroom-'+k+'-01' for k in ['Light','AC','Temperature','Humidity']]
SH = 'deviceState'
HANDLER = """
import boto3, json, os
iot = boto3.client('iot-data', endpoint_url=os.environ['ENDPOINT'])
table = boto3.resource('dynamodb').Table(os.environ['TABLE'])
devices = os.environ['DEVICES'].split(',')
def reply(code, body):
    return dict(statusCode=code,body=json.dumps(body))
def handler(event, context):
    name = event['pathParameters']['deviceId']
    if name not in devices:
        return reply(404,'unknown device')
    args = dict(thingName=name,shadowName='deviceState')
    if event['requestContext']['http']['method']=='GET':
        return reply(200,json.load(iot.get_thing_shadow(**args)['payload']))
    try:
        state = json.loads(event['body'])['state']
        key = 'desired' if name in devices[:2] else 'reported'
        values = state[key]
        fields = [{'power','brightness'},{'power','temperature','mode'},{'temperature'},{'humidity'}]
        if not isinstance(values,dict) or not values or set(values)-fields[devices.index(name)]:
            raise ValueError
        for k,v in values.items():
            if k in ('power','mode'):
                if v not in (['ON','OFF'] if k=='power' else ['cool','dry','fan','auto']):
                    raise ValueError
            else:
                lo,hi = (16,30) if name==devices[1] else ((-40,85) if k=='temperature' else (0,100))
                if type(v) not in (int,float) or not lo<=v<=hi:
                    raise ValueError
    except (KeyError,ValueError,TypeError):
        return reply(400,'invalid state')
    payload=json.dumps({'state':{key:values}}).encode()
    result=json.load(iot.update_thing_shadow(**args,payload=payload)['payload'])
    if key=='reported':
        table.put_item(Item=dict(deviceId=name,version=result['version'],ts=result['timestamp'],data=json.dumps(values)))
    return reply(200,result)
"""
session=boto3.Session(region_name=REGION)
def client(name):
    return session.client(name)
def check(condition,label):
    if not condition:
        raise RuntimeError(label)
def log(*args):
    print(datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),*args,flush=True)
def main():
    account=client('sts').get_caller_identity()['Account']
    check(account==ACCOUNT,'wrong account')
    log('ACCOUNT',account,REGION,TAGS)
    endpoint='https://'+client('iot').describe_endpoint(endpointType='iot:Data-ATS')['endpointAddress']
    shadow=session.client('iot-data',endpoint_url=endpoint)
    db=client('dynamodb')
    ap=client('apigatewayv2')
    fn=client('lambda')
    s3=client('s3')
    tags={x['Key']:x['Value'] for x in s3.get_bucket_tagging(Bucket=BUCKET)['TagSet']}
    check(TAGS.items()<=tags.items(),'bucket tags')
    def read(d):
        return json.load(shadow.get_thing_shadow(thingName=d,shadowName=SH)['payload'])
    def update(d,patch,version):
        payload=json.dumps(dict(state=patch,version=version)).encode()
        return json.load(shadow.update_thing_shadow(thingName=d,shadowName=SH,payload=payload)['payload'])
    original={d:read(d) for d in DEV}
    for d,b in original.items():
        log('BASE',d,SH,b['version'],b['state'])
        check(all(set(x)<= {'welcome'} for x in b['state'].values()),'non-demo state: stop')
    name='ClassroomW2-'+uuid.uuid4().hex[:8]
    key='week2/'+name+'/manifest.json'
    clean=[]
    touched={}
    def request(d,state=None,status=200,signed=True):
        url=api['ApiEndpoint']+'/devices/'+d
        body=json.dumps(dict(state=state)).encode() if state else None
        method='PUT' if state else 'GET'
        r=AWSRequest(method=method,url=url,data=body,headers={'Content-Type':'application/json'})
        if signed:
            SigV4Auth(session.get_credentials().get_frozen_credentials(),'execute-api',REGION).add_auth(r)
        q=urllib.request.Request(url,data=body,method=method,headers=dict(r.headers))
        try:
            with urllib.request.urlopen(q,timeout=15) as resp:
                code,data=resp.status,resp.read()
        except urllib.error.HTTPError as e:
            code,data=e.code,e.read()
        log(method,d,code,'signed' if signed else 'anonymous')
        if code!=status:
            raise RuntimeError(str(data[:180]))
        return json.loads(data)
    try:
        manifest=json.dumps(dict(devices=DEV,shadow=SH)).encode()
        s3.put_object(Bucket=BUCKET,Key=key,Body=manifest,ContentType='application/json')
        clean.append(('S3 object',lambda:s3.delete_object(Bucket=BUCKET,Key=key)))
        check(s3.get_object(Bucket=BUCKET,Key=key)['Body'].read()==manifest,'S3 mismatch')
        log('S3 PASS',BUCKET,key)
        db.create_table(TableName=name,BillingMode='PAY_PER_REQUEST',
            KeySchema=[dict(AttributeName='deviceId',KeyType='HASH'),dict(AttributeName='version',KeyType='RANGE')],
            AttributeDefinitions=[dict(AttributeName='deviceId',AttributeType='S'),dict(AttributeName='version',AttributeType='N')],
            Tags=[dict(Key=k,Value=v) for k,v in TAGS.items()])
        clean.append(('DynamoDB',lambda:db.delete_table(TableName=name)))
        db.get_waiter('table_exists').wait(TableName=name,WaiterConfig={'Delay':2,'MaxAttempts':40})
        log('DDB ACTIVE',name)
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,'w') as z:
            z.writestr('app.py',HANDLER)
        arn=fn.create_function(FunctionName=name,Runtime='python3.12',Role='arn:aws:iam::'+account+':role/LabRole',
            Handler='app.handler',Code={'ZipFile':buf.getvalue()},Timeout=12,MemorySize=256,Tags=TAGS,
            Environment={'Variables':dict(DEVICES=','.join(DEV),ENDPOINT=endpoint,TABLE=name)})['FunctionArn']
        clean.append(('Lambda',lambda:fn.delete_function(FunctionName=name)))
        fn.get_waiter('function_active_v2').wait(FunctionName=name)
        api=ap.create_api(Name=name,ProtocolType='HTTP',Tags=TAGS)
        aid=api['ApiId']
        clean.append(('API',lambda:ap.delete_api(ApiId=aid)))
        fn.add_permission(FunctionName=name,StatementId='Gateway',Action='lambda:InvokeFunction',
            Principal='apigateway.amazonaws.com',SourceArn=f'arn:aws:execute-api:{REGION}:{account}:{aid}/*/*/devices/*')
        integ=ap.create_integration(ApiId=aid,IntegrationType='AWS_PROXY',IntegrationUri=arn,PayloadFormatVersion='2.0')
        for verb in ['GET','PUT']:
            ap.create_route(ApiId=aid,RouteKey=verb+' /devices/{deviceId}',AuthorizationType='AWS_IAM',Target='integrations/'+integ['IntegrationId'])
        ap.create_stage(ApiId=aid,StageName='$default',AutoDeploy=True,Tags=TAGS)
        log('API READY',aid,name)
        time.sleep(8)
        request(DEV[0])
        request(DEV[0],status=403,signed=False)
        request(DEV[1],dict(desired={'temperature':40}),400)
        for d,values in zip(DEV,[dict(power='ON',brightness=70),dict(power='ON',temperature=24,mode='cool')]):
            touched[d]=dict(desired=dict.fromkeys(values),reported=dict.fromkeys(values))
            start=time.monotonic()
            request(d,dict(desired=values))
            pending=request(d)
            delta=pending['state']['delta']
            check(delta==values,'delta mismatch')
            log('PENDING',d,pending['version'],delta)
            update(d,dict(reported=delta),pending['version'])
            done=request(d)
            check(not done['state'].get('delta') and values.items()<=done['state']['reported'].items(),'report mismatch')
            log('SYNC PASS',d,done['version'],round(1000*(time.monotonic()-start)),'ms',values)
        for d,k,v in [(DEV[2],'temperature',27.5),(DEV[3],'humidity',62)]:
            touched[d]=dict(reported={k:None})
            for sample in [v,v+1]:
                result=request(d,dict(reported={k:sample}))
                row=db.get_item(TableName=name,ConsistentRead=True,Key={'deviceId':{'S':d},'version':{'N':str(result['version'])}})['Item']
                check(json.loads(row['data']['S'])=={k:sample} and request(d)['state']['reported'][k]==sample,'sensor mismatch')
                log('SENSOR PASS',d,result['version'],sample)
        log('TESTS PASSED')
    finally:
        errors=[]
        for d,patch in touched.items():
            try:
                current=read(d)
                update(d,patch,current['version'])
                check(read(d)['state']==original[d]['state'],'restore mismatch')
                log('RESTORED',d)
            except Exception as e:
                log('RESTORE ERROR',d,str(e));errors.append(d)
        for label,action in reversed(clean):
            try:
                action()
                log('DELETE REQUEST OK',label)
            except Exception as e:
                log('CLEAN ERROR',label,str(e));errors.append(label)
        check(not errors,'Check cleanup '+str(errors))
if __name__=='__main__':
    main()

