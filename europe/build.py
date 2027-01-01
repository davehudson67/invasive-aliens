g=open('../src/geo.js').read();geo=g[g.index('//GEO-START'):g.index('//GEO-END')].replace('C=20,R=30','C=12,R=15').replace('71.8','67.6')
geo=geo.replace('land[i]=true;city[i]={n,cap}','land[i]=true;if(!city[i])city[i]={n,cap}')
s=open('../src/species.js').read();
open('/tmp/rules.js','w').write(geo+'\n'+s+'\n'+open('src/engine.js').read())
import re,base64
h=open('../src/head.html').read();spr=h[h.index('<svg width="0"'):h.index('</defs></svg>')+13]
logo='data:image/png;base64,'+base64.b64encode(open('../assets/onestop_logo.png','rb').read()).decode()
import sys
if "rules" in sys.argv:sys.exit()
p=open('src/page.html').read();js=geo+'\n'+s+'\n'+open('src/engine.js').read()+'\n'+open('src/ui.js').read()
import math
HW=44*.643/12;HR=HW/math.sqrt(3);vb=f"{HW*12.5*20:.1f} {(1.5*HR*14+2*HR)*20:.1f}"
open('index.html','w').write(p.replace('__SPRITES__',spr).replace('__VB__',vb).replace('__JS__',js).replace('__LOGO__',logo));print(len(p)+len(js)+len(spr))
