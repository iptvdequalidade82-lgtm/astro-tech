# Busca packshots na API pública VTEX (Pague Menos / Extrafarma) e baixa candidatas.
import json, sys, urllib.request, urllib.parse, os, re
Q = {
 '10': 'princess dreaming', '06': 'dance midnight 50ml', '23': 'power of seduction 50ml',
 '27': 'lyra eudora', '02': 'volpe eudora', '25': 'gabriela sabatini 60ml',
 '24': 'golden secret', '11': 'i love mont anne luxe', '16': 'embaixador miami 305',
 '22': 'the icon 50ml', '13': 'midnight muse 80ml', '08': 'la victorie', '18': 'eudora eau de parfum 75ml',
 '15': 'lapidus cool night', '19': 'aura crisp flower', '12': 'mercedes benz air',
}
out = sys.argv[1]
for host in ['www.paguemenos.com.br', 'www.extrafarma.com.br']:
  for pid, q in Q.items():
    url = f'https://{host}/api/catalog_system/pub/products/search?ft={urllib.parse.quote(q)}&_from=0&_to=7'
    try:
      d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30))
    except Exception as e:
      print(host, pid, 'ERR', e); continue
    for k, p in enumerate(d[:6]):
      for j, im in enumerate(p['items'][0]['images'][:2]):
        u = im['imageUrl'].split('?')[0]
        u = re.sub(r'/ids/(\d+)/', r'/ids/\1-1200-1200/', u)
        fn = f"{out}/{pid}_{host.split('.')[1][:2]}{k}{j}.jpg"
        try:
          data = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
          open(fn, 'wb').write(data)
          print(pid, os.path.basename(fn), p['productName'][:70])
        except Exception as e:
          print('imgERR', u, e)
