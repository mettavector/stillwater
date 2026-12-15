from pathlib import Path
s=Path('landscape.js').read_text()
s=s[s.index('function landscape('):].replace('w=innerWidth,h=document.body.clientHeight','w=stage.clientWidth,h=stage.clientHeight')
s=s[:s.index(' const now=new Date()')]+""" const night=dark,sky={x:.78,y:.4,r:.07}
 stage.classList.toggle('night',dark)
"""+s[s.index(' // On compact windows'):]
s=s.replace('const compact=w<=1000','const compact=false')
s=s.replace(' sceneLight={x:S,y:sy,night,reach:Math.hypot(w,h)*.44}\n','')
p=Path('leaf-studies')
(p/'leaves.html').write_text((p/'template.html').read_text().replace('/*SCENE*/',s))
