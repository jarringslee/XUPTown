import type { ModelBuilder } from './model'
import { yardY, walkY, type PlanPoint } from './layout'

// 38：西端连廊前的平台沿直线收边，从靠近主楼的位置向东转为弧阶。
function southEdge(run:number) {
  const edge:PlanPoint[]=[]
  const angle=Math.acos((112-132.5)/29.5)
  for(let i=0;i<=20;i++){
    const a=i*angle/20
    edge.push([132.5+(29.5+run)*Math.cos(a),-330+(14.5+run)*Math.sin(a)])
  }
  edge.push([94.9,edge[edge.length-1][1]])
  return edge
}

// 主楼南面实拍 010。按弧长分灯位，避开西侧直段和尽头的楼角。
const base=walkY+0.6
function lampsOnArc(){
  const rim=southEdge(-0.66).slice(0,-1)
  const lengths=[0]
  for(let i=1;i<rim.length;i++){
    const [x,z]=rim[i-1], [a,c]=rim[i]
    lengths.push(lengths[i-1]+Math.hypot(a-x,c-z))
  }
  const run=lengths.at(-1)!
  return Array.from({length:14},(_,j)=>{
    const distance=2.2+(run-3.5)*j/13
    const i=lengths.findIndex(d=>d>=distance)
    const [x,z]=rim[i-1], [a,c]=rim[i]
    const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1])
    return {x:x+t*(a-x),y:base+2.73,z:z+t*(c-z)}
  })
}
export const officeLamps=lampsOnArc()

// 33–43。长楼在东，附楼在西，二层蓝窗连廊横跨楼南小路。
export function offices(b:ModelBuilder){
  const cream = b.pixel?'porcelain':'wall'
  const brick = b.pixel?'officeBrick':'stone'
  const front = -346, back = -330, west = 103, east = 162
  const height = 18.8
  const pitch=(east-west-4)/14
  // 从入口前场到连廊下的同一块抬高平台，南侧弧阶落到小路。
  b.slab('stone',[[74,-347],[101,-348],[102,-353],[121.7,-353],[121.7,-346],
    [162,-346],...southEdge(0),[94.9,-329],[74,-331]],yardY,base)
  for(let i=1;i<=2;i++)
    b.slab('stone',[[94.9,-330],...southEdge(i*0.47)],yardY,base-i*0.164)
  for(let i=0;i<5;i++){
    b.box('stone',87.6,yardY+0.0715*(5-i),-347-i*0.45,26,0.143*(5-i),0.48)
  }
  for(const {x,y,z} of officeLamps){
    b.cylinder('shadow',x,base+0.07,z,0.19,0.21,0.14,8)
    b.cylinder(b.pixel?'rock':'metal',x,base+1.25,z,0.14,0.15,2.5,10)
    b.cylinder(b.pixel?'brass':'roof',x,y-0.24,z,0.15,0.114,0.14,8)
    b.crown(b.pixel?'lamp':'trim',x,y,z,0.249,0.249,0.249,0)
  }
  b.box('wall',132.5,base+height/2,-338,59,height,16)
  b.box('roof',132.5,base+height+0.1,-338,59.5,0.25,16.5)
  for(const s of [-1,1]){
    const z=s===-1?front:back
    b.box(cream,132.5,base+height+0.39,z,59.4,0.57,0.35)
    b.box(cream,132.5,base+height-0.68,z,59.25,0.23,0.48)
    for(let j=0;j<14;j++){
      const x=west+2.1+(j+0.5)*pitch
      if(s<0 && x>107 && x<123) continue
      b.box(cream,x-pitch*0.5,base+9.25,z,0.59,18.5,0.62)
      for(let i=0;i<5;i++){
        const h=base+2.09+3.54*i
        b.box('glass',x,h,z+0.048*s,2.53,2.14,0.15)
        b.box('stone',x,h-1.15,z+0.1*s,2.76,0.16,0.38)
        b.box('metal',x,h+0.37,z+0.136*s,2.54,0.072,0.09)
        b.box('trim',x-0.28,h,z+0.144*s,0.09,2.12,0.08)
        if(i>0 && (j+i)%3===0) b.box('roof',x+0.65,h-1.48,z+0.29*s,1,0.49,0.49)
      }
    }
  }
  for(const x of [west,east]){
    const s=x===west?-1:1
    b.box(cream,x,base+19.2,-338,0.34,0.54,16.1)
    for(let k=0;k<3;k++)for(let i=0;i<5;i++)b.box('darkGlass',x+0.06*s,base+2.1+3.54*i,-343+k*4.5,0.19,2.22,1.55)
  }
  // 西端红砖楼梯间和纵向玻璃，绿地尖角处能看到宽台阶与架空入口。
  b.box(brick,104.1,base+10.13,-343.7,7.4,20.26,8.15)
  b.box(cream,100.28,base+9.58,-345.05,0.56,19.16,4.1)
  b.box('glass',100.29,base+9.79,-340.99,0.48,19.58,2.14)
  b.box('glass',103.28,base+9.5,-330.07,2.03,19,0.54)
  for(let i=0;i<5;i++){
    const h=base+2.12+3.65*i
    b.box('darkGlass',105,h,-347.85,3.55,2.08,0.28)
    b.box(cream,105,h-0.66,-348.34,3.92,1.12,1.14)
    b.box('roof',100.22,h,-341.05,0.81,0.13,2.22)
  }
  // 27、29：低层北翼独立调轮廓。门朝停车场，西侧首层退入雨棚下。
  b.box(cream,114.7,yardY+4.05,-362,14,8.1,25.6)
  b.box('roof',114.7,yardY+8.18,-362,14.4,0.22,26)
  b.box(cream,114.7,base+4.07,-347.7,13.42,8.14,3.4)
  for(const x of [107.64,121.76]){
    for(let i=0;i<5;i++) for(const h of [2.2,5.95]) b.box('glass',x,yardY+h,-372+i*5,0.24,2.03,2.98)
  }
  for(let i=0;i<3;i++) for(const h of [2.13,5.98]){
    if(i===1 && h<4)continue
    b.box('darkGlass',110.5+4.2*i,yardY+h,-374.87,2.25,2.24,0.18)
  }
  b.box('shadow',114.7,yardY+1.76,-374.87,2.38,3.1,0.17)
  b.box('stone',114.7,yardY+0.14,-375.61,3.68,0.28,1.7)
  b.box('stone',114.7,yardY+0.07,-376.68,3.68,0.14,0.46)
  for(const x of [109.6,119.8])b.box('foliage',x,walkY+0.48,-376.4,4.5,0.89,1.63)
  b.box('roof',114.7,yardY+3.56,-375.51,3.64,0.34,1.52)
  b.box(cream,104.02,base+6.25,-356.2,7.42,4.14,17.8)
  b.box('glass',100.26,base+6.22,-356.2,0.23,2.26,14.9)
  b.box('darkGlass',107.18,base+1.95,-355.4,1,3.9,12.8)
  b.box('shadow',102.9,base+3.87,-352.5,6.6,0.29,6.25)
  for(const z of [-364,-358,-351])b.box(cream,100.83,base+2.09,z,0.97,4.18,1)
  for(let i=0;i<5;i++) b.box('stone',100.25-i*0.42,yardY+0.0715*(5-i),-356.3,0.48,0.143*(5-i),17.2)
  b.box('stone',104.4,yardY+0.3575,-356.25,8.28,0.715,18.4)
  // 弧形附楼与连廊。柱子沿通道两侧布置；中间净空可透视。
  const arc:PlanPoint[]=[]
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/32
    arc.push([92.5-20*Math.sin(a),-333+22*Math.cos(a)])
  }
  const plan:PlanPoint[]=[[72.5,-336],[92.5,-336],...arc]
  b.slab(brick,plan,yardY,base+8.24)
  b.slab(b.pixel?'hallRoof':'roof',plan,base+8.24,base+8.53)
  for(let i=1;i<arc.length;i++){
    b.panel(cream,...arc[i-1],...arc[i],base+8.22,base+8.96,0.38)
    if(i%2===0)b.panel('darkGlass',...arc[i-1],...arc[i],base+2.5,base+5.5,0.23)
  }
  b.box(cream,83,base+4.02,-339,19.7,8.04,6.5)
  b.box('glass',83,base+5.99,-342.31,16.6,2.46,0.16)
  b.box('darkGlass',83,base+1.78,-342.32,13.07,3.56,0.2)
  b.box(cream,97.92,base+6.04,-338.9,11.2,4.14,6.11)
  for(const s of [-1,1]) {
    for(const x of [93.1,96.9,101.2]) {
      b.box(cream,x,base+1.99,-338.9+s*2.48,0.64,3.98,0.64)
    }
    for(let i=0;i<3;i++){
      const x=94.18+3.6*i
      b.box('glass',x,base+6,-338.9+s*3.08,3,2.78,0.17)
      b.box('metal',x,base+6.07,-338.9+s*3.19,0.085,2.74,0.09)
    }
  }
}
