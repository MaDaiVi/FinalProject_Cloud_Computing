
import boto3, json, os
iot = boto3.client('iot-data', endpoint_url=os.environ['ENDPOINT'])
table = boto3.resource('dynamodb').Table(os.environ['TABLE'])
devices = os.environ['DEVICES'].split(',')
def reply(code, body):
    return dict(statusCode=code,body=json.dumps(body))
def handler(event, context):
    name = event['pathParameters']['deviceId']
    print(context.aws_request_id, name, event['requestContext']['http']['method'])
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
