"""Assemble index.html from src/. Run: python3 build.py"""
import re
r=lambda p:open('src/'+p).read()
g=r('geo.js');geo=g[g.index('//GEO-START'):g.index('//GEO-END')+len('//GEO-END')]
js=(r('logic.js')+'\n'+r('ui.js')).replace('/*SPECIES*/',r('species.js'))
sw="\nif('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:'&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{});\n"
html=r('head.html')+r('body.html')+r('sheet.css.html')+'\n<div class="sheet" id="sheet" role="dialog" aria-modal="true"><div class="card" id="card"></div></div>\n<script>\n{\n'+geo+'\n'+js+sw+'}\n</script>\n</body></html>\n'
import base64
html=html.replace('__OSLOGO__','data:image/png;base64,'+base64.b64encode(open('assets/onestop_logo.png','rb').read()).decode())
open('index.html','w').write(html);print('built index.html',len(html),'bytes')
