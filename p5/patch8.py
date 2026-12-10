p='head.js';s=open(p).read()
a=" if(pg){const c=P('cord'),from="
assert s.count(a)==1
s=s.replace(a," s+='<g pointer-events=\"none\">';// cable bodies: taps pass through to the device underneath\n"+a)
b=" s+=mtr;// the meter sits on top"
assert s.count(b)==1
s=s.replace(b," s+='</g>';\n"+b)
open(p,'w').write(s)
