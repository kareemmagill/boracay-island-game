# Draws where trees may grow on Boracay from the OpenStreetMap data alone (no satellite photo).
# Usage: python3 tools/make_tree_map.py boracay.json boracay_trees.png 215   (needs Pillow and NumPy)
import json,sys,numpy as np
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1])); out=sys.argv[2]
SX,SY=d['grid']['sx'],d['grid']['sy']; W=1024; H=round(W*5644/4096)
cw,ch=SX/W,SY/H
def pts(p): # flat [x,y,...] or [[x,y],...] map metres -> pixel
    if p and isinstance(p[0],(list,tuple)): p=[v for q in p for v in q]
    return [((p[i]+SX/2)/cw,(SY/2-p[i+1])/ch) for i in range(0,len(p)-1,2)]
def layer(): return Image.new('F',(W,H),0)
dens=Image.new('L',(W,H),0); D=ImageDraw.Draw(dens)
BASE=int(sys.argv[3]) if len(sys.argv)>3 else 140
for ring in d['coast']:
    if len(ring)>2: D.polygon(pts(ring),fill=BASE)          # ordinary land: coconut and scrub
K={'wood':250,'scrub':235,'wetland':200,'golf':70,'grass':45,'pitch':10,'resid':150,'comm':12,'constr':12,
   'beach':0,'water':0,'pool':0,'rock':0,'reef':0}
order=['resid','golf','grass','pitch','comm','constr','wood','scrub','wetland','beach','rock','reef','water','pool']
for k in order:
    for a in d['areas']:
        if a['k']==k and len(a['p'])>=6: D.polygon(pts(a['p']),fill=K[k])
for b in d['buildings']:
    if len(b['p'])>=6: D.polygon(pts(b['p']),fill=0,outline=0)
den=np.asarray(dens,dtype=np.float32)/255
rng=np.random.default_rng(7)
g=rng.random(den.shape)<den
img=np.zeros((H,W,3),np.uint8); img[g]=(40,140,40)   # passes the game's "green pixel" test
Image.fromarray(img).save(out,optimize=True)
print('green px',int(g.sum()))
