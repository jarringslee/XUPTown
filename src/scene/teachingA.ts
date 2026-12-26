import { Vector3 } from 'three'
import { yardY as y, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'
import { passageAxes, teachingAPath, teachingAStair, type Wing } from './teachingLayout'

const [north,middle,south]=teachingAPath
const centre=middle.length/2

// 折角处沿两翼的角平分线拼合，外墙和屋面共用折点。
function outline(depth:number,porch=false){
  const edge=(d:number):PlanPoint[]=>[
    north.point(0,d),
    middle.point(-d*Math.tan((middle.yaw-north.yaw)/2),d),
    middle.point(middle.length+d*Math.tan((south.yaw-middle.yaw)/2),d),
    south.point(south.length,d),
  ]
  const front=edge(-depth)
  if(porch)front.splice(2,0,middle.point(19,-depth),middle.point(19,-7.4),
    middle.point(43,-7.4),middle.point(43,-depth))
  return [...front,...edge(depth).reverse()]
}

function localBox(b:ModelBuilder,wing:Wing){
  return (material:Finish,a:number,h:number,d:number,w:number,t:number,l:number)=>{
    const [x,z]=wing.point(a,d)
    b.box(material,x,y+h,z,w,t,l,wing.yaw)
  }
}

// 日常教室窗只绘制朝外的玻璃、窗框和横档。窗台、立柱与空调保留厚度。
function windows(b:ModelBuilder,wing:Wing,side:number){
  const box=localBox(b,wing)
  const face=(f:Finish,a:number,h:number,d:number,w:number,t:number)=>{
    const [x1,z1]=wing.point(a-side*w/2,side*d)
    const [x2,z2]=wing.point(a+side*w/2,side*d)
    const lo=y+h-t/2, hi=lo+t
    b.face(f,new Vector3(x1,lo,z1),new Vector3(x2,lo,z2),
      new Vector3(x2,hi,z2),new Vector3(x1,hi,z1))
  }
  const frame=b.pixel?'alloy':'trim'
  return (a:number,i:number,width:number,high:boolean,ac=false,depth=9.79)=>{
    const h=4*i+2.15, height=high?1.55:2.46
    const w=high?width*0.73:width
    face(frame,a,h,depth,w+0.24,height+0.18)
    face('glass',a,h,depth+0.032,w,height)
    face(frame,a+0.13,h,depth+0.06,0.095,height)
    if(!high)face(frame,a,h+0.61,depth+0.07,w,0.095)
    box('stone',a,h-height/2-0.11,side*(depth+0.05),w+0.33,0.16,0.39)
    if(ac){
      box(frame,a+0.68,h-height/2+0.26,side*(depth+0.24),0.94,0.57,0.49)
      face('louver',a+0.81,h-height/2+0.26,depth+0.505,0.56,0.4)
    }
  }
}

function facades(b:ModelBuilder,wing:Wing){
  const box=localBox(b,wing)
  const brick=b.pixel?'officeBrick':'stone'
  const cream=b.pixel?'porcelain':'wall'
  const main=wing===middle
  const bays=main?12:wing===north?7:8
  const span=main?48:wing.length-8.5
  const start=main?centre-span/2:wing===north?2.6:5.9
  for(const s of [-1,1]){
    const pane=windows(b,wing,s)
    // 正面二层架空，中央四开间再抬一层。院内首层入口与两端连廊对齐。
    const bottom=(offset:number)=>!main?0:s>0?(offset<8?4:0):offset<8?12:offset<12?8:0
    for(let j=0;j<bays;j++){
      const a=start+(j+0.5)*span/bays
      const lo=bottom(Math.abs(a-centre))
      const top=main?28.5:27.1
      box(brick,a,(lo+top)/2,s*9.52,span/bays,top-lo,0.46)
      for(let i=lo/4;i<7;i++){
        pane(a,i,2.75,i===6,(j*3+i*2)%7<2 && i>0)
      }
    }
    for(let j=0;j<=bays;j++){
      const a=start+j*span/bays
      const lo=bottom(Math.abs(a-centre)+0.5)
      const top=main && s>0?20.45:24.3
      box(brick,a,(top+lo)/2,s*9.89,0.69,top-lo,0.36)
    }
    for(let i=1;i<=6;i++){
      const gap=main?bottom(0)>4*i?(i<2?12:8):0:0
      const width=span/2-gap
      for(const dir of [-1,1]){
        box(brick,start+span/2+dir*(gap+width/2),4*i,s*9.83,width,0.67,0.28)
      }
    }
    if(!main)continue
    for(const axis of passageAxes){
      const a=axis<centre?3.95:middle.length-3.95
      for(let i=0;i<7;i++){
        if(s>0 && i<4){
          box(cream,axis,4*i+1.93,9.68,3.85,4,0.83)
          box('darkGlass',axis,4*i+1.57,10.11,3.28,3.14,0.15)
          box('trim',axis,4*i+1.52,10.22,0.11,3.05,0.11)
          box(cream,axis,4*i+3.27,10.14,3.83,0.24,0.39)
        }else{
          box('darkGlass',a,i*4+1.84,s*9.46,4.02,1.11,0.16)
          box('trim',a,i*4+1.84,s*9.59,0.14,1.1,0.13)
          box('stone',a,i*4+1.2,s*9.6,4.23,0.19,0.46)
        }
      }
    }
  }
  if(main)return
  const sign=wing===north?-1:1
  const end=sign<0?0:wing.length
  // 侧山墙以浅色实墙为主，外角仅留窄窗、横缝。
  for(let i=0;i<7;i++){
    box('darkGlass',end+sign*0.07,i*4+2.08,-6.8,0.18,1.91,1.13)
    box('stone',end+sign*0.08,i*4+0.26,0,0.21,0.2,18.84)
  }
  box(cream,end-sign*1.1,13.63,-9.53,2.2,27.26,0.71)
  box('roof',wing.length/2,27.85,-9.1,wing.length-3.7,0.18,2.36)
  for(let j=0;j<=bays;j++)
    box('metal',start+j*span/bays,27.49,-9.61,0.11,0.72,0.12)
}

function entrances(b:ModelBuilder){
  const box=localBox(b,middle)
  const cream=b.pixel?'porcelain':'wall'
  const stone=b.pixel?'metroStone':'stone'
  const light=b.pixel?'lamp':'trim'
  function doors(d:number,lo:number,hi:number,n:number){
    const s=Math.sign(d)
    box('darkGlass',centre,(hi+lo)/2,d,n*1.5,hi-lo,0.14)
    for(let j=0;j<=n;j++)
      box('trim',centre+1.5*(j-n/2),(hi+lo)/2,d+s*0.1,0.095,hi-lo,0.07)
    for(const h of [lo+2.34,hi-0.12])
      box('trim',centre,h,d+s*0.12,n*1.5,0.1,0.08)
    box('metal',centre,lo+1.08,d+s*0.15,n*1.5,0.14,0.08)
  }
  doors(-7.48,0.2,3.62,14)
  doors(-7.48,4,7.66,10)
  doors(9.48,0.59,3.59,10)
  box('darkGlass',centre,8.41,-7.5,15.5,1.12,0.16)
  box(cream,centre,10.54,-7.69,16,3.09,0.73)
  box(cream,centre,10.44,-9.71,1.22,3.23,0.98)
  box(cream,centre,8.81,-9.02,16.4,0.44,2.57)
  box('stone',centre,8.57,-10.22,16.54,0.14,0.36)
  box(b.pixel?'cafeRed':'metal',centre,7.37,-7.66,10.4,0.51,0.13)
  for(const s of [-1,1]){
    box(cream,centre+s*9.98,6.01,-7.7,4.02,4.11,0.75)
    box('darkGlass',centre+s*9.98,6.36,-8.1,3.67,1.33,0.14)
    const [x,z]=middle.point(centre+s*7.74,-9.64)
    b.cylinder(cream,x,y+5.91,z,0.56,0.56,11.83)
    for(const a of [4.06,10.81]){
      box(cream,centre+s*a,1.89,-13.98,0.66,3.78,0.8)
      box(light,centre+s*a,3.63,-11.15,0.53,0.15,0.53)
    }
  }
  // 二层大平台下保留通道，踏步跟随同一块斜梁。平台两侧留实心砖栏板。
  box(cream,centre,3.81,-11.55,23.94,0.38,8.5)
  b.panel(cream,...middle.point(centre,-25),...middle.point(centre,-15.7),y-0.43,y,23.86,4)
  for(let j=0;j<24;j++){
    const d=-25+9.3*(j+0.5)/24
    box(stone,centre,(j+1)/6-0.115,d,23.56,0.23,9.3/24)
    box(b.pixel?'metal':'seam',centre,(j+1)/6-0.04,d-9.3/48,23.56,0.077,0.055)
  }
  for(const a of [centre-11.86,centre+11.86]){
    b.panel(cream,...middle.point(a,-25.03),...middle.point(a,-15.72),y-0.53,y+1.03,0.36,4)
    b.panel(stone,...middle.point(a,-25.06),...middle.point(a,-15.72),y+1.02,y+1.13,0.4,4)
    box(cream,a,4.25,-12.53,0.37,1.56,6.42)
    box(stone,a,5.08,-12.52,0.41,0.11,6.46)
  }
  for(let i=0;i<5;i++)
    box(stone,centre,0.075*(5-i),9.69+i*0.51,14.35,0.15*(5-i),0.52)

  // A26、32：沿侧墙向北上六级台阶，到平台左转入楼。东侧挡墙与檐口围合门廊。
  const end=localBox(b,south)
  const {axis,back,foot}=teachingAStair
  const depth=foot-back,center=(back+foot)/2
  end('darkGlass',south.length+0.07,2.33,back+1,0.16,2.91,1.73)
  end('trim',south.length+0.19,2.32,back+1,0.1,2.87,0.11)
  end(cream,axis,4.36,center,4.02,0.99,depth+0.32)
  end(cream,axis,2,back,3.9,4,0.26)
  end(cream,axis+1.78,2,center,0.26,4,depth)
  end('stone',axis,0.45,back+0.98,3.72,0.9,1.96)
  for(let i=0;i<6;i++)
    end(b.pixel?'deck':'stone',axis-0.1,0.075*(6-i),foot-2.2+i*0.4,3.51,0.15*(6-i),0.4)
  const corner=windows(b,south,1)
  for(let i=0;i<7;i++){
    corner(south.length-1.25,i,1.57,i===6,i===0 || i===3,9.44)
    end('glass',south.length+0.061,2.2+4*i,2.62,0.12,1.83,1.65)
    end('trim',south.length+0.14,2.2+4*i,2.62,0.06,1.84,0.075)
    end('stone',south.length+0.11,1.22+4*i,2.62,0.26,0.14,1.78)
  }
}

export function teachingA(b:ModelBuilder){
  const cream=b.pixel?'porcelain':'wall'
  b.slab(cream,outline(9.4,true),y,y+12)
  b.slab(cream,outline(9.4),y+12,y+27.19)
  b.slab('roof',outline(9.65),y+27.19,y+27.42)
  for(const wing of teachingAPath)facades(b,wing)
  entrances(b)

  // 主楼女儿墙略高于两翼，保留实拍远景能看出的几组屋顶天线。
  const box=localBox(b,middle)
  box('roof',centre,27.75,0,48,0.77,19.12)
  for(const side of [-1,1]){
    box(cream,centre+side*23.9,28,0,0.25,0.99,19.42)
    box('stone',centre,28.57,side*9.53,48.2,0.14,0.66)
    box(cream,centre+side*18,29.03,2.4,5.5,1.83,4)
    box('roof',centre+side*18,30,2.4,5.95,0.17,4.36)
  }
  for(const a of [10,15,19,48]){
    box('metal',a,30.15,-4.5,0.19,4.2,0.19)
    box('metal',a,31.1,-4.5,1.19,0.16,0.18)
    for(const s of [-1,1])
      box('roof',a+s*0.54,31.34,-4.5,0.18,1.67,0.3)
  }
}
