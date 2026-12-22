# Byter ut toppnivåsatser i spel/js/grafik.js mot dem med samma namn i en ny fil:  python tools/omrit/byt.py ny.js
# En sats = en rad i kolumn 0 och alla indragna rader (eller rader som börjar med }) efter den. Nya namn läggs in före satsen «// @efter NAMN».
import re,sys
G='spel/js/grafik.js'
def satser(t):
    ut=[];cur=None
    for r in t.split('\n'):
        if cur is not None and (r[:1] in (' ','}')): cur.append(r)
        else:
            cur=[r]; ut.append(cur)
    return ut
def namn(s):
    m=re.match(r'(?:export )?(?:function|const|let) (\w+)',s[0]); return m.group(1) if m else None
old=satser(open(G,encoding='utf8').read()); ny=satser(open(sys.argv[1],encoding='utf8').read())
efter=None;n=0
for s in ny:
    m=re.match(r'// @efter (\w+)',s[0])
    if m: efter=m.group(1); continue
    k=namn(s)
    if not k: continue
    i=next((i for i,o in enumerate(old) if namn(o)==k),None)
    if i is None:
        j=next(i for i,o in enumerate(old) if namn(o)==efter); old.insert(j+1,s); efter=k; print('ny',k)
    else: old[i]=s; efter=k
    n+=1
open(G,'w',encoding='utf8',newline='\n').write('\n'.join('\n'.join(o) for o in old)); print(n,'satser')
