p='head.js';L=open(p).read().split('\n')
i=next(k for k,l in enumerate(L) if l.startswith("  const dd=pg.d,fs=Math.min(20,dd.h*.4);s+=`<rect"))
assert L[i].endswith(":'');")
L[i]=L[i].replace("fs=Math.min(20,dd.h*.4);s+=`<rect","fs=Math.min(20,dd.h*.4);s+='<g pointer-events=\"none\">';s+=`<rect",1)+"s+='</g>';// display: taps reach the case"
open(p,'w').write('\n'.join(L))
