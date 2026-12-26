import { cedar, groveTree, tree } from './grove'
import { eastEdge as edge, eastSite, eastYard, walkY } from './layout'
import type { ModelBuilder } from './model'
import { parkedCar } from './northStreet'
import type { Finish } from './pixelTiles'

const yardBase=walkY+0.01
const z=eastSite.gateZ
const roadY=walkY-0.15

// 56、69：同一排红砖楼在院内有雨棚和入口，临街侧只见窗、腰线和空调。
function brickFront(b:ModelBuilder,x:number,v:number,length:number,face:'street'|'court'|'return'){
  const across=face==='return'
  const sign=face==='street'?1:-1
  const silver=b.pixel?'alloy':'trim'
  const panel=(finish:Finish,d:number,h:number,out:number,w:number,height:number,t:number)=>{
    const u=out*sign
    if(across)b.box(finish,x+u,yardBase+h,v+d,t,height,w)
    else b.box(finish,x+d,yardBase+h,v+u,w,height,t)
  }
  panel('stone',length/2,0.23,0.025,length,0.46,0.09)
  panel('stone',length/2,3.47,0.045,length,0.28,0.16)
  const n=Math.round(length/3.75)
  for(let j=0;j<n;j++){
    const d=(j+0.5)*length/n
    for(let level=0;level<2;level++){
      if(face!=='street' && level===0 && j%5===2){
        panel('shadow',d,1.26,0.04,1.81,2.52,0.11)
        panel(b.pixel?'grille':'metal',d,1.18,0.11,1.56,2.36,0.1)
        panel(silver,d,1.18,0.18,0.062,2.36,0.065)
        panel('stone',d,0.078,0.39,2,0.156,0.8)
        continue
      }
      const h=1.8+3.4*level
      panel(silver,d,h,0.015,1.72,1.71,0.13)
      panel('glass',d,h,0.088,1.51,1.52,0.068)
      panel(silver,d,h-0.17,0.14,0.07,1.2,0.052)
      panel(silver,d,h+0.4,0.14,1.54,0.07,0.052)
      if(!level && j%3!==1){
        panel(silver,d+1.38,2.55,0.2,0.79,0.54,0.4)
        panel('louver',d+1.33,2.55,0.41,0.53,0.39,0.04)
      }
    }
  }
  if(face!=='street'){
    panel('roof',length/2,3.1,0.65,length,0.16,1.3)
    for(let j=0;j<n;j+=2)panel('stone',j*length/n+0.16,1.54,1.18,0.16,3.1,0.16)
  }
}

function worksYard(b:ModelBuilder){
  const {west,east,north,south,entryZ}=eastYard
  const w=east-west,d=south-north
  const x=(west+east)/2,v=(north+south)/2,y=yardBase
  const brick=b.pixel?'officeBrick':'stone'
  const gray=b.pixel?'metroStone':'wall'
  b.box('paving',x,y-0.05,v,w,0.1,d)
  // 南、东两翼为二层，北面低库房的背墙沿环道，保留端头山墙和轻坡顶。
  const end=east-8,inner=south-8
  b.box(brick,x,y+3.42,south-4,w,6.84,8)
  b.box(brick,east-4,y+3.42,v-4,8,6.84,d-8)
  b.box('roof',x,y+6.96,south-4,w+0.5,0.26,8.5)
  b.box('roof',east-4,y+6.94,v-4.25,8.5,0.22,d-8)
  for(const side of [south,inner])b.box(gray,x,y+6.67,side,w+0.6,0.26,0.44)
  for(const side of [end,east])b.box(gray,side,y+6.67,v-4.2,0.44,0.26,d-8.4)
  brickFront(b,west,south,w,'street')
  brickFront(b,west,inner,w-8,'court')
  brickFront(b,end,north+8,d-16,'return')
  const rear=north+8,ridge=north+4
  b.extrude(gray,[[north,y],[north,y+4.5],[ridge,y+5.55],[rear,y+4.5],[rear,y]],west,end,'x')
  for(const side of [-1,1]){
    b.panel(b.pixel?'rock':'roof',(west+end)/2,ridge+4.35*side,(west+end)/2,ridge,
      y+4.39,y+4.54,w-8+0.5,1.16)
  }
  for(let j=0;j<9;j++){
    const u=west+2.5+j*4.73
    b.box('louver',u,y+1.69,rear+0.04,3.86,3.38,0.15)
    b.box('shadow',u,y+3.43,rear+0.18,4.27,0.17,0.52)
  }
  // 灰墙在院口断开，门柱间净宽与竹林中的短路共用。
  for(const side of [-1,1]){
    const gate=entryZ+3*side
    const limit=side<0?rear:inner
    b.box(gray,west+0.32,y+1.63,(gate+limit)/2,0.49,3.26,Math.abs(limit-gate))
    b.box(b.pixel?'porcelain':'trim',west+0.46,y+1.86,gate+0.43*side,0.94,3.72,0.86)
    b.box('metal',west-0.042,y+2.15,gate+0.43*side,0.09,0.52,0.8)
    b.box('grille',west+1.82,y+1.37,gate+0.07*side,2.74,2.72,0.14)
  }
  for(const [u,c] of [[8,'metal'],[11,'roof'],[21,'trim'],[24,'shadow'],[34,'sign'],[37,'trim']] as const)
    parkedCar(b,west+u,inner-4.35,c,y)
  for(const [u,a] of [[west+12,rear+2.5],[west+31,rear+2.7],[west+17,inner-3.78]]){
    b.box('grass',u,y+0.024,a,1.72,0.048,1.72)
    groveTree(b,u,y+0.048,a,0.96)
  }
}

// 70–74：北边门房挑檐跨过人行通道。南侧独立门柱只保留深色石面和金属装饰。
function lodge(b:ModelBuilder){
  const y=walkY,stone=b.pixel?'rock':'stone',cap=b.pixel?'metroStone':'roof'
  const gold=b.pixel?'brass':'louver'
  const x=edge-6.5,v=z-10.27
  b.box(stone,x,y+1.75,v,10,3.5,5.1)
  b.box('shadow',x,y+3.43,v,10.37,0.14,5.43)
  b.box(stone,x,y+3.69,v,10.74,0.42,5.78)
  b.box(cap,x,y+3.97,v,10.82,0.14,5.83)
  b.box('trim',x-5,y+1.86,v+0.58,0.15,2,2.24)
  b.box('glass',x-5.081,y+1.86,v+0.58,0.06,1.85,2.08)
  b.box('trim',x-5.122,y+2.35,v+0.58,0.048,0.084,2.1)
  for(let i=0;i<3;i++){
    const a=x-3.37+2.8*i
    const door=i===2,h=door?1.32:1.8,height=door?2.64:1.72
    b.box('trim',a,y+h,v+2.59,2.04,height,0.1)
    b.box(door?'darkGlass':'glass',a,y+h,v+2.65,1.88,height-0.12,0.06)
    b.box('trim',a,y+h,v+2.71,0.08,height,0.07)
  }
  const portal=edge-1.34
  b.box(stone,portal,y+1.92,z-5.39,2.61,3.84,0.71)
  b.box(stone,edge-0.76,y+1.92,z-9.33,1.52,3.84,3.35)
  b.box(stone,portal,y+4.07,z-8.02,2.61,0.58,6.03)
  b.box('shadow',portal,y+4.37,z-8.02,2.77,0.14,6.15)
  b.box(stone,portal,y+4.56,z-8.02,2.96,0.27,6.4)
  b.box(b.pixel?'lamp':'trim',portal,y+3.755,z-6.67,0.78,0.11,0.58)
  for(const side of [-1,1]){
    const u=portal+side*1.34
    b.box(b.pixel?'cafeRed':'metal',u,y+2.1,z-5.4,0.095,1.04,0.59)
    b.box('sign',u,y+1.16,z-5.4,0.095,0.81,0.59)
    for(let i=0;i<3;i++)b.box('trim',u+side*0.06,y+1.84+0.25*i,z-5.4,0.05,0.085,0.23)
  }
  const p=z+4.89
  b.extrude(stone,[[p,y],[p,y+5.6],[p+2.94,y+5.6],[p+4.31,y]],edge-2.2,edge,'x')
  for(let i=0;i<3;i++)b.box(stone,edge-1.13,y+3.4+i*0.48,p+0.33,2.59,0.25,0.93)
  b.box(gold,edge+0.039,y+2.67,p+1.55,0.08,4.26,0.098)
  b.box(gold,edge+0.046,y+4.83,p+1.55,0.098,0.22,0.72)
  // 76：从院边绿篱到门房的石球分两组，中间留出行人缺口。
  for(const [start,count] of [[edge-17.75,3],[edge-14.55,5]]){
    for(let i=0;i<count;i++){
      const u=start+0.64*i
      b.cylinder(cap,u,y+0.075,z-8.5,0.215,0.255,0.15,8)
      b.crown(cap,u,y+0.407,z-8.5,0.31,0.31,0.31,0)
    }
  }
  b.box('leaf',edge-13.02,y+0.46,z-10,3.1,0.91,1.18)
  // 75、79：院墙和栏内各有一排常绿树，低篱顺着桥脚收边。
  const head=eastSite.schoolZ
  b.box('foliage',185.02,y+0.45,head+6.8,1.08,0.9,11.7)
  for(let i=0;i<3;i++)tree(b,183.5,y,head+2.2+3.86*i,0.96+0.06*i,true)
  b.box('foliage',edge-1.35,y+0.42,head-1.2,1.93,0.84,18.5)
  for(let i=0;i<6;i++){
    const v=head+7.05-i*3.5
    const u=edge-1.16+0.15*Math.sin(3.7*i)
    if(v>head){
      b.box(cap,u,y+0.073,v,1.94,0.15,1.94)
      b.box('grass',u,y+0.15,v,1.71,0.05,1.71)
    }
    if(i<2)tree(b,u,y+0.175,v,0.98+0.08*i,true)
    else {
      // 引桥向围栏侧弯，逐棵抬高最低分枝，给靠栏台阶让出净空。
      const h=y+5.5+0.64*(i-2)
      b.cylinder('bark',u,(y+h)/2,v,0.13,0.24,h-y,7)
      if(b.pixel)b.cylinder('limewash',u,y+0.61,v,0.25,0.26,1.22,7)
      b.crown('foliage',u,h+0.28,v,2.46,1.96,2.4,i)
      for(const s of [-1,1])b.crown('leaf',u+s*0.96,h+1.54+s*0.44,v-s*0.8,1.98,1.87,2.36,i+s)
      b.crown('leaf',u,h+2.17,v,2.07,1.8,2.2,i+3)
    }
  }
  b.box('foliage',edge-6.1,y+0.46,z+6.02,7.91,0.91,1.76)
  cedar(b,edge-5.5,y,z+9,0.94)
  cedar(b,edge-2.18,y,z+10.22,1.03)
}

// 中央岛的两端分别布置升降杆，岗亭两头圆弧收边，减速带横跨各自车道。
function checkpoint(b:ModelBuilder){
  const x=edge-7.5,y=roadY,blue=b.pixel?'sign':'metal'
  const silver=b.pixel?'steel':'roof',red=b.pixel?'cafeRed':'metal'
  const yellow=b.pixel?'brass':'stone'
  const base=y+0.19
  b.box('stone',x,y+0.077,z,7.12,0.226,1.74)
  for(const [h,height,r,paint] of [
    [0,0.86,0.74,silver],[0.86,1.28,0.72,'glass'],[2.14,0.28,0.75,silver],
    [2.42,0.36,0.76,'louver'],[2.78,0.12,0.81,silver],
  ] as const){
    const mid=base+h+height/2
    b.box(paint,x,mid,z,1.77,height,r*2)
    for(const side of [-1,1])b.cylinder(paint,x+side*0.89,mid,z,r,r,height,12)
  }
  for(const s of [-1,1]){
    for(const u of [x-0.91,x+0.91])b.box(silver,u,base+1.51,z+s*0.71,0.074,1.34,0.083)
    const bar=x+s*2.22
    b.box(blue,bar,base+0.58,z+s*0.59,0.41,1.16,0.39)
    b.box('trim',bar,base+1.01,z+s*2.64,0.112,0.131,4.01)
    for(let i=0;i<6;i++)
      b.box(red,bar,base+1.01,z+s*(1+i*0.65),0.128,0.15,0.33)
    b.box('shadow',x+s*4.4,y+0.047,z-s*2.71,0.37,0.095,3.81)
    for(let i=0;i<6;i++)
      b.box(yellow,x+s*4.4,y+0.084,z-s*(1.08+i*0.62),0.29,0.073,0.28)
    b.box('metal',x+s*3.04,base+1.13,z,0.097,2.26,0.1)
    b.box(blue,x+s*3.09,base+1.69,z,0.09,0.84,0.48)
    for(let j=0;j<3;j++){
      const u=x+s*(3.92+j*0.98)
      b.extrude(yellow,[[z-0.26,y],[z+0.26,y],[z+0.14,y+0.64],[z-0.14,y+0.64]],u-0.17,u+0.17,'x')
      b.box('shadow',u,y+0.26,z,0.35,0.11,0.44)
    }
    b.box(yellow,x+s*4.92,y+0.49,z,2.29,0.07,0.08)
    const railZ=z+s*4.86,start=edge-13.82,finish=edge-(s<0?2.63:2.22)
    b.box(silver,(start+finish)/2,walkY+0.1,railZ,finish-start,0.09,0.072)
    const count=Math.round((finish-start)/0.42)
    for(let i=0;i<count;i++){
      const a=start+(finish-start)*i/count
      for(const side of [0,0.32])b.box(silver,a+side,walkY+0.49,railZ,0.048,0.98,0.048)
      b.panel(silver,a,railZ,a+0.16,railZ,walkY+0.94,walkY+1,0.054,0.09)
      b.panel(silver,a+0.16,railZ,a+0.32,railZ,walkY+1.03,walkY+1.09,0.054,-0.09)
    }
  }
}

export function eastGate(b:ModelBuilder){
  worksYard(b)
  lodge(b)
  checkpoint(b)
}
