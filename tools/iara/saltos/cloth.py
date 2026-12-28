from pixel import *
import numpy as np
def curves(meta):
 poses=[p for p in meta if p['tag']=='Mortal']
 times=np.cumsum([0]+[p['ticks'] for p in poses[:-1]])
 a=np.maximum.accumulate([p['angle'] for p in poses])
 # Velocity through the turn drives the hem. Successive sections respond more slowly.
 drift=[-20,-12,0,10,-3,-30,-39,-36,-28,-21,-12,-6,0,3,4,3,1,-1,-2,1,4,8,15,23,27,19,14,0,-20,-30,-26,-21]
 delta=.25
 angles=np.full(6,-20.);rate=angles*0
 result=[]
 for q in range(times[-1]*4+1):
  t=q*delta
  rot=np.interp(t,times,a)
  base=np.interp(t,times,drift)
  for j in range(6):
   target=rot+base*(1-.09*j)
   prev=angles[j-1] if j else target
   gravity=-sin(radians(angles[j]+90))*9*j/5
   goal=target*.25+prev*.75+gravity+np.interp(t,[0,10,16,26,34,42,48,52,58,62,69],[0,0,-2,-6,-9,-4,5,11,10,-6,0])*j/5
   w=1.85-.25*j
   rate[j]+=delta*((goal-angles[j])*w*w-1.23*w*rate[j])
   angles[j]+=delta*rate[j]
  if t in times:result.append(angles.copy())
 return result
def hem(pen,angles,base,turn,blend):
 # Root follows belt. Keep six inextensible spans and taper both edges.
 def normal(a):return np.array(vec(a+270,1))
 pts=[np.array(base)-[pen.x,pen.y]]
 for j,a in enumerate(angles):
  pts.append(pts[-1]+np.array(vec(a+180,3+blend*.35)))
 ns=[normal(a) for a in list(angles)+[angles[-1]]]
 def xy(i,d):return tuple(pts[i]+ns[i]*d)
 def band(c,left,right):
  for i in range(6):
   pen.poly(c,*xy(i,left[i]),*xy(i+1,left[i+1]),*xy(i+1,right[i+1]),*xy(i,right[i]))
 band('#18435d',[-3,-4,-4,-4,-3,-2,0],[3,4,4,3,3,2,0])
 band('#087980',[-2,-3,-3,-3,-2,-1,0],[2,3,3,2,2,1,0])
 pen.line('#12b9a6',*xy(0,2),*xy(1,3),*xy(2,3),*xy(3,2),*xy(4,1))
 pen.line('#82f4ce',*xy(4,-2),*xy(5,-1),*xy(6,0))
