from pathlib import Path
import boto3,uuid,json,time,urllib.request,sys,datetime
s=boto3.Session(region_name='us-east-1')
assert s.client('sts').get_caller_identity()['Account']=='923441810848'
c=s.client('s3')
def log(*args):
    print(datetime.datetime.now(datetime.timezone.utc).isoformat(),*args,flush=True)
b='classroom-demo-'+uuid.uuid4().hex[:12]
files={'index.html':'text/html; charset=UTF-8','app.js':'application/javascript','app.css':'text/css'}
c.create_bucket(Bucket=b)
try:
    log('ACCOUNT 923441810848 us-east-1',b)
    c.put_bucket_tagging(Bucket=b,Tagging={'TagSet':[dict(Key='Project',Value='ClassroomDigitalTwin'),dict(Key='Owner',Value='24110007')]})
    for f,m in files.items():
        c.put_object(Bucket=b,Key=f,Body=Path('site',f).read_bytes(),ContentType=m,CacheControl='no-store')
    c.put_bucket_website(Bucket=b,WebsiteConfiguration={'IndexDocument':{'Suffix':'index.html'}})
    c.put_public_access_block(Bucket=b,PublicAccessBlockConfiguration=dict(BlockPublicAcls=True,IgnorePublicAcls=True,BlockPublicPolicy=False,RestrictPublicBuckets=False))
    c.put_bucket_policy(Bucket=b,Policy=json.dumps(dict(Version='2012-10-17',Statement=[dict(Effect='Allow',Principal='*',Action='s3:GetObject',Resource=['arn:aws:s3:::'+b+'/'+f for f in files])])))
    url='http://'+b+'.s3-website-us-east-1.amazonaws.com/'
    log('WEBSITE',url)
    for i in range(8):
        try:
            for f in files:
                with urllib.request.urlopen(url+('' if f=='index.html' else f),timeout=6) as r:
                    assert r.read()==Path('site',f).read_bytes()
                    log('HTTP',r.status,f)
            break
        except Exception as e:
            log(str(e))
            time.sleep(3)
    log('Temporary site, Ctrl+C to stop')
    time.sleep(1200)
except KeyboardInterrupt:
    pass
finally:
    c.delete_bucket_policy(Bucket=b)
    for f in files:
        c.delete_object(Bucket=b,Key=f)
    c.delete_bucket(Bucket=b)
    log('DELETED',b)
