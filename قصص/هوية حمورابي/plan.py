import json,os
def W(w,do,who=None,**k):
    d={"word":w,"do":do}
    if who:d["who"]=who
    d.update(k);return d
def A(t,do,who=None,**k):
    d=W("",do,who,**k);d.pop("word");return {"at":t,**d}
def cam(x,y,z,**k):return dict(x=x,y=y,zoom=z,**k)
def a(id,x,dir,expr="calm",**k):return dict(id=id,x=x,dir=dir,expr=expr,**k)
