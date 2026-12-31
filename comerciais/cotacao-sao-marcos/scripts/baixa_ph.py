import json,sys,urllib.request,os,subprocess
def get(u):
    return subprocess.run(['curl','-sSf','--retry','4','-A','Mozilla/5.0',u],capture_output=True,check=True).stdout
def files(a): return json.loads(get('https://api.polyhaven.com/files/'+a))
R=os.environ.get("PH","/home/user/ph"); os.makedirs(R,exist_ok=True)
def save(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(get(u))
for m in filter(None,sys.argv[1].split(",")):
    f=files(m); k='2k' if '2k' in f['gltf'] else '1k'; g=f['gltf'][k]['gltf']; save(g['url'],f'{R}/{m}/{m}.gltf')
    for n,x in g['include'].items(): save(x['url'],f'{R}/{m}/{n}')
    print(m,k)
if len(sys.argv[2])<2: sys.argv[2]=""
for h in filter(None,sys.argv[2].split(",")):
    f=files(h); save(f['hdri']['2k']['hdr']['url'],f'{R}/hdri/{h}.hdr')
for t in sys.argv[3].split(','):
    f=files(t)
    for mp,o in (('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')):
        if mp in f: save(f[mp]['2k']['jpg']['url'],f'{R}/tex/{t}_{o}.jpg')
        else: print('sem',t,mp,list(f))
