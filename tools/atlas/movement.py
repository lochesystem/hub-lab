"""Junco 0.3. Keep old frames for combat, previews and comparison."""
from pathlib import Path
from math import sin, cos, pi, tau, radians, hypot
import json
from PIL import Image
import core as c

art = Path(__file__).resolve().parents[2] / 'experiments/junco/art'
groups = dict(idle=16, walk=16, run=16, flight=24, land=8, roll=24, brake=8, turn=8, wall=8)


def pose(name, t):
    phase = tau*t/16
    p = c.Pose(x=0, a=(-4,-6,211), b=(6,-4,14))
    if name == 'idle':
        p.hip += .65*sin(phase)
        p.b = (6,-4,14+5*sin(phase-.5))
        p.a = (-4,-6,211+5*sin(phase-.7))
        p.blink = t == 12
        p.tilt = [0,0,0,0,0,0,0,0,0,0,0,-6,-14,-9,-4,0][t]
    elif name in ('walk','run'):
        run = name == 'run'
        feet = ([(7,0),(4,0),(1,0),(-2,0),(-5,0),(-8,1),(-10,3),(-10,5),
                 (-9,7),(-7,8),(-4,8),(-1,7),(3,6),(6,5),(8,3),(9,1)]
                if run else [(4,0),(3,0),(2,0),(1,0),(0,0),(-1,0),(-2,0),(-3,0),
                 (-4,0),(-5,1),(-4,2),(-2,3),(0,3),(2,2),(4,2),(5,1)])
        p.feet = (*feet[t],*feet[(t+8)%16])
        p.hip = ([10,9,9,10,11,11,11,11] if run else [11,10,10,11,11,12,12,12])[t%8]
        p.lean = (4 if run else 2) + .6*cos(2*phase-1)
        p.wind = .94 if run else .31
        a = cos(phase-.38)
        p.a = (-2-5*a,-5+2*a*a,181-13*a) if run else (-3-3*a,-6+a*a,198-11*a)
        p.b = (3+4*a,-5+3*a*a,18+12*a) if run else (4+2*a,-5+a*a,15+8*a)
    else:
        # hip, lean, front and far soles, two wrists and daggers, airflow, ear fold
        keys = {
            'flight': [
                (0,9,4,-6,0,5,0,-6,-4,184,6,-3,15,.45,.18),
                (2,12,3,-5,0,5,2,-7,-2,171,6,0,40,.8,.22),
                (5,12,3,-6,1,4,6,-7,-1,160,5,3,56,.96,.14),
                (8,11,2,-7,3,5,6,-7,-2,178,6,2,37,.83,.12),
                (11,10,2,-7,4,6,5,-6,-4,195,7,0,18,.6,.07),
                (14,10,2,-6,5,6,3,-6,-4,205,7,-1,11,.42,0),
                (18,11,2,-5,4,6,1,-7,-2,175,7,-2,2,.23,0),
                (21,12,2,-5,2,5,0,-7,-1,162,6,-3,5,.13,0),
                (23,12,2,-5,1,5,0,-6,-2,159,6,-4,8,.1,0)],
            'land': [
                (0,10,3,-6,0,5,0,-6,-3,174,6,-4,10,.3,.05),
                (2,6,5,-7,0,5,0,-7,-4,189,6,-5,-6,.47,.45),
                (4,8,4,-7,0,5,0,-6,-5,199,6,-4,0,.32,.41),
                (7,12,1,-5,0,5,0,-4,-6,211,6,-4,14,0,0)],
            'roll': [
                (0,11,2,-6,3,5,2,-7,-2,171,7,-1,12,.46,.12),
                (3,9,4,-5,4,5,5,-5,-5,192,6,-3,16,.8,.23),
                (7,8,5,-3,5,3,6,-3,-6,183,4,-5,55,.91,.32),
                (12,8,5,-2,5,3,6,-2,-6,171,4,-5,60,.83,.4),
                (16,9,4,-4,4,4,5,-4,-6,190,5,-4,38,.78,.33),
                (20,10,3,-6,4,5,4,-6,-4,181,6,-2,22,.64,.17),
                (23,10,2,-7,4,6,5,-6,-4,195,7,0,18,.6,.07)],
            'brake': [
                (0,9,1,-7,1,8,0,-6,-2,162,7,-1,27,1,0),
                (3,8,-2,-6,0,8,0,-6,-3,183,7,1,41,.69,.04),
                (7,12,1,-5,0,5,0,-4,-6,211,6,-4,14,0,0)],
            'turn': [
                (0,9,-3,-7,0,6,0,-6,-3,155,6,-2,12,.06,.25),
                (3,8,0,-7,0,6,0,-7,-2,183,7,-2,-8,.22,.43),
                (7,10,4,-7,1,6,0,-6,-3,169,7,-2,30,.9,0)],
            'wall': [
                (0,9,1,-6,1,5,5,-6,-3,190,5,4,97,.36,.18),
                (4,10,1,-6,2,5,5,-6,-3,187,5,3,98,.24,.14),
                (8,9,1,-6,1,5,5,-6,-3,190,5,4,97,.36,.18)]
        }
        h,l,a,b,d,e,u,v,w,x,y,z,p.wind,p.fold = c.key(t,keys[name])
        p.hip,p.lean,p.feet,p.a,p.b = h,l,(a,b,d,e),(u,v,w),(x,y,z)
    return p


def mass(p):
    x,y = p.shoulder()
    # Approximate trunk, pelvis, head, forelimbs and folded hind legs. Exclude loose fabric.
    points = [(x/2,(y+p.hip)/2,32),(0,p.hip,15),(x+1,y+5,23)]
    for j in (0,1):
        a,b = p.feet[2*j:2*j+2]
        k,l = c.joint(2*j-1,p.hip,a,b+1,6,1)
        points += [(k,l,7),(a,b,3),(*p.grip(j)[:2],5)]
    return [sum(q[i]*q[2] for q in points)/100 for i in (0,1)]


def angle(t):
    s = min(1,max(0,t/23))
    return 360*s - 42*sin(tau*s)


def scarf(p,name,t,a):
    x,y = p.shoulder()
    # Offset each strand along the previous orientations of its root.
    flow = {'flight':c.key(t,[(0,-8),(5,-39),(12,-3),(21,44)])[0],
            'land':c.key(t,[(0,42),(2,12),(5,-46),(7,-24)])[0],
            'wall':29,'run':9,'walk':-12,'idle':-26}.get(name,-22+26*p.wind)
    for j in (1,0):
        u,v = x,y+1
        for i in range(1,15-4*j):
            lag = a-angle(t-i*.29) if name=='roll' else 0
            wave = 16*sin(.49*i-tau*t/(8 if name in ('run','wall') else 16)+j)
            bend = flow-16*j+wave-lag
            if name=='roll':
                bend += 24*sin(radians(a)) - 22*cos(radians(a))
            dx,dy = c.vec(180-bend)
            nx,ny = u+dx,v+dy
            c.line(c.red if j else c.hot,u,v,nx,ny,w=2 if i<10 and not j else 1)
            if not j and i<9:
                c.dot('ffab58',nx,ny+1)
            u,v = nx,ny


def extend():
    meta = json.loads((art/'joints.json').read_text())[:615]
    total = len(meta)+sum(groups.values())
    atlases = []
    for f,w,h,oy in [('junco',128,96,64),('single',80,64,48)]:
        im = Image.new('RGBA',(16*w,((total+15)//16)*h))
        old = Image.open(art/(f+'.png'))
        im.paste(old.crop((0,0,16*w,39*h)))
        atlases.append((f,w,h,oy,im))
    for name,n in groups.items():
        for t in range(n):
            p = pose(name,t)
            a = angle(t) if name=='roll' else 0
            layers = c.stack()
            c.rabbit(p,t if name=="idle" else 48+t)
            for j in (0,1):
                x,y,_ = p.grip(j)
                c.pick('Luvas de trás' if j else 'Luvas da frente')
                c.line(c.ink,x-1,y-1,x,y-1)
                c.dot(c.light if not j else c.blue,x-1,y+1)
                c.dot(c.gold if not j else 'b78048',x+1,y)
            layers['Lenço'].paste((0,0,0,0),(0,0,256,128))
            c.pick('Lenço')
            scarf(p,name,t,a)
            # Blend the mass reference into normal flight registration at the ends.
            blend = min(1,t/4,(23-t)/4) if name=='roll' else 0
            mx,my = mass(p)
            cx,cy = c.mix(3,mx,blend), c.mix(15,my,blend)
            co,si = cos(radians(a)),sin(radians(a))
            def point(x,y):
                return [round(3+(x-cx)*co+(y-cy)*si,1),round(-15+(x-cx)*si-(y-cy)*co,1)]
            idx = len(meta)
            meta.append([0,0,1,*[point(*p.grip(j)[:2])+point(*p.tip(j)) for j in (0,1)]])
            for f,w,h,oy,sheet in atlases:
                img = c.layer()
                for k,part in layers.items():
                    if f=='single' and k=='Adaga fria':continue
                    img.alpha_composite(part)
                # Transform around pixel centers. Both blade anchors share this mapping.
                u,v=w//2+3.5,oy-15+.5
                cel=img.transform((w,h),Image.Transform.AFFINE,
                    (co,si,128.5+cx-u*co-v*si,-si,co,96.5-cy+u*si-v*co))
                l,b,r,d=cel.getbbox()
                assert l>0 and r<w and b>0 and d<h,(name,t,cel.getbbox())
                sheet.paste(cel,(idx%16*w,idx//16*h))
    for f,_,_,_,im in atlases:im.save(art/(f+'.png'),optimize=True)
    (art/'joints.json').write_text(json.dumps(meta,separators=(',',':')))


if __name__=='__main__':
    extend()
