"""Offline integration test. Only the external transports and AWS SDK are replaced."""
import contextlib, io, json, sys, unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

root=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/'backend'),str(root/'simulator')]
import device_simulator as sim
from mqtt_client import IoTShadowClient
aws=MagicMock()
with patch.dict(sys.modules, boto3=aws), patch.dict('os.environ',
    ENDPOINT='https://example.invalid',TABLE='fixture',DEVICES=','.join(sim.DEVICES)):
    import app

lamp,ac,temp,humidity=sim.DEVICES
def api(name, values=None, field='desired'):
    event={'pathParameters':{'deviceId':name},'requestContext':{'http':{'method':'GET' if values is None else 'PUT'}},
           'body':json.dumps({'state':{field:values}})}
    with contextlib.redirect_stdout(io.StringIO()):
        return app.handler(event, SimpleNamespace(aws_request_id='fixture'))['statusCode']

class ShadowTest(unittest.TestCase):
    def setUp(self):
        app.iot.reset_mock()
        app.table.reset_mock()
        def update(**kw):
            value=json.loads(kw['payload'])
            value.update(version=9,timestamp=1)
            return {'payload':io.BytesIO(json.dumps(value).encode())}
        app.iot.update_thing_shadow.side_effect=update
        app.iot.get_thing_shadow.return_value={'payload':io.BytesIO(b'{"state":{}}')}

    def test_get_and_unknown_device(self):
        self.assertEqual(api(lamp),200)
        self.assertEqual(api('unknown'),404)
        app.iot.get_thing_shadow.assert_called_once_with(thingName=lamp,shadowName='deviceState')

    def test_invalid_commands_do_not_write(self):
        for device,values in [(ac,{'temperature':40}),(ac,{'mode':'other'}),(lamp,{'brightness':101}),
                              (lamp,{'power':True}),(ac,{}),(ac,{'temperature':False})]:
            self.assertEqual(api(device,values),400)
        self.assertEqual(api(humidity,{'humidity':101},'reported'),400)
        app.iot.update_thing_shadow.assert_not_called()

    def test_sensors(self):
        for thing,field,value in [(temp,'temperature',27.5),(humidity,'humidity',62)]:
            self.assertEqual(api(thing,{field:value},'reported'),200)
            item=app.table.put_item.call_args.kwargs['Item']
            self.assertEqual((item['deviceId'],item['version'],json.loads(item['data'])),(thing,9,{field:value}))

    def test_reconnect_get_delta_and_duplicate(self):
        client=IoTShadowClient.__new__(IoTShadowClient)
        client.thing_name=ac
        client.base_topic='$aws/things/'+ac+'/shadow/name/deviceState'
        client.client=MagicMock()
        client.on_delta=lambda d:sim.handle_delta(ac,'air_conditioner',d)
        def message(topic,state,v):
            m=SimpleNamespace(topic=client.base_topic+topic,payload=json.dumps(dict(state=state,version=v)).encode())
            client._on_message(None,None,m)
        with patch.dict(sim.clients,{ac:client}),contextlib.redirect_stdout(io.StringIO()):
            client._on_connect(client.client,None,None,SimpleNamespace(is_failure=False),None)
            client.client.publish.assert_called_once_with(client.base_topic+'/get','{}',qos=1)
            for version,mode in enumerate(['cool','dry','fan','auto','OFF'],1):
                desired={'mode':mode} if mode!='OFF' else {'power':'OFF'}
                self.assertEqual(api(ac,desired),200)
                sent=json.loads(app.iot.update_thing_shadow.call_args.kwargs['payload'])['state']['desired']
                if version==1: message('/get/accepted',{'delta':sent},version)
                else: message('/update/delta',sent,version)
                message('/update/delta',sent,version)
                self.assertEqual(client.client.publish.call_count,version+1)
                args=client.client.publish.call_args.args
                self.assertEqual(args[0],client.base_topic+'/update')
                self.assertEqual(json.loads(args[1]),{'state':{'reported':desired}})

if __name__=='__main__': unittest.main(verbosity=2)
