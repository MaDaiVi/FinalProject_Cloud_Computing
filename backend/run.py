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
from pathlib import Path
HANDLER=Path(__file__).with_name('app.py').read_text()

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
    name='ClassroomW4-'+uuid.uuid4().hex[:8]
    key='week4/'+name+'/manifest.json'
    clean=[]
    def remove_logs():
        logs=client('logs')
        try:
            logs.delete_log_group(logGroupName='/aws/lambda/'+name)
        except logs.exceptions.ResourceNotFoundException:
            pass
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
        clean.append(('CloudWatch log group',remove_logs))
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
        request('Classroom-Unknown-01',status=404)
        request(DEV[0],status=403,signed=False)
        request(DEV[1],dict(desired={'temperature':40}),400)
        from awsiot import mqtt_connection_builder
        from awscrt import auth,mqtt
        from queue import Queue
        d=DEV[1]
        root='$aws/things/'+d+'/shadow/name/'+SH
        creds=session.get_credentials().get_frozen_credentials()
        provider=auth.AwsCredentialsProvider.new_static(creds.access_key,creds.secret_key,creds.token)
        def connect():
            conn=mqtt_connection_builder.websockets_with_default_aws_signing(
                endpoint=endpoint.split('//')[1],region=REGION,credentials_provider=provider,
                client_id=name,clean_session=True)
            conn.connect().result(12)
            log('MQTT CONNECT',name)
            return conn
        conn=connect()
        conn.disconnect().result(8)
        touched[d]=dict(desired=dict(mode=None,temperature=None,power=None),reported=dict(mode=None,temperature=None,power=None))
        request(d,dict(desired=dict(power='ON',temperature=24,mode='cool')))
        time.sleep(3)
        state=request(d)['state']
        check(state['delta']['mode']=='cool' and 'mode' not in state['reported'],'offline')
        log('OFFLINE PENDING',state)
        conn=connect()
        try:
            qos=mqtt.QoS.AT_LEAST_ONCE
            def sub(suffix):
                q=Queue()
                def receive(topic,payload,**kwargs):
                    q.put(json.loads(payload))
                future,_=conn.subscribe(topic=root+suffix,qos=qos,callback=receive)
                check(future.result(10)['qos'] is not None,'subscribe')
                return q
            current=sub('/get/accepted')
            changes=sub('/update/delta')
            conn.publish(topic=root+'/get',payload='{}',qos=qos)[0].result(10)
            for mode in ['cool','dry','fan','auto','off']:
                start=time.monotonic()
                target = {'power':'OFF'} if mode=='off' else {'mode':mode}
                if mode=='cool':
                    msg=current.get(timeout=10)
                    delta=msg['state']['delta']
                else:
                    request(d,dict(desired=target))
                    msg=changes.get(timeout=10)
                    delta=msg['state']
                check(target.items() <= delta.items(),'unexpected mode')
                log('MQTT RX',mode,msg['version'],delta)
                payload=json.dumps(dict(state=dict(reported=delta),version=msg['version']))
                conn.publish(topic=root+'/update',payload=payload,qos=qos)[0].result(10)
                for _ in range(8):
                    doc=request(d)
                    if not doc['state'].get('delta') and target.items() <= doc['state']['reported'].items():
                        break
                    time.sleep(.3)
                else:
                    raise RuntimeError('no confirmation')
                log('MQTT CONFIRMED',mode,doc['version'],'ms',round(1000*(time.monotonic()-start)))
        finally:
            conn.disconnect().result(8)
        lamp=DEV[0]
        touched[lamp]=dict(desired=dict(power=None,brightness=None),reported=dict(power=None,brightness=None))
        for power,level in [('ON',70),('OFF',0)]:
            target=dict(power=power,brightness=level)
            request(lamp,dict(desired=target))
            snap=request(lamp)
            check(target.items() <= snap['state']['delta'].items(), 'light pending')
            update(lamp,dict(reported=target),snap['version'])
            confirmed=request(lamp)['state']
            check(not confirmed.get('delta') and target.items()<=confirmed['reported'].items(),'lamp mismatch')
            log('LIGHT CONFIRMED',power,level)
        for device,field,value in [(DEV[2],'temperature',27.5),(DEV[3],'humidity',62)]:
            touched[device]=dict(reported={field:None})
            result=request(device,dict(reported={field:value}))
            item=db.get_item(TableName=name,Key={'deviceId':{'S':device},'version':{'N':str(result['version'])}},ConsistentRead=True)['Item']
            check(json.loads(item['data']['S'])[field]==value,'DDB mismatch')
            log('DDB VERIFIED',device,value)
        for _ in range(6):
            events=client('logs').filter_log_events(logGroupName='/aws/lambda/'+name,filterPattern='"Classroom-AC-01"')['events']
            if events:
                log('CLOUDWATCH',name,events[-1]['message'].strip())
                break
            time.sleep(3)
        else:
            raise RuntimeError('CloudWatch event missing')
        log('TEST COMPLETE')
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
