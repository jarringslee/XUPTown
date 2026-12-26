import { Vector3 } from 'three'
import { brickCorner, eastCorner, eastEdge, eastSite, groundBed, northEdge, walkY, type PlanPoint } from './layout'
import { northBoundary } from './northCampus'
import { cedar } from './grove'
import type { ModelBuilder } from './model'

const { mid, south, deckZ, gateZ, publicX, publicZ, schoolX, schoolZ, farFence, farEdge } = eastSite
const road = walkY-0.15
const halfRoad = 13.5
const driveN = gateZ-4.8, driveS = gateZ+4.8

// 普通铁栏。柱和横向钢管保留厚度，千米长的细竖条只保留从内、外两侧能看到的面。
export function ironFence(b:ModelBuilder, [x,z]:PlanPoint, [u,v]:PlanPoint, sharedStart=false) {
  const length = Math.hypot(u-x,v-z)
  const bays = Math.ceil(length/3.6)
  const dx = (u-x)/length, dz = (v-z)/length
  const point = (s:number,h:number)=>new Vector3(x+dx*s,walkY+h,z+dz*s)
  b.panel('stone',x,z,u,v,road,walkY+0.16,0.24)
  for(const h of [0.29,1.89]) b.panel('metal',x,z,u,v,walkY+h,walkY+h+0.085,0.095)
  for(let i=0;i<=bays;i++){
    const t = i*length/bays
    if(i>0 || !sharedStart) b.box('metal',x+dx*t,walkY+1.14,z+dz*t,0.15,2.08,0.15)
    if(i===bays)continue
    for(let j=1;j<10;j++){
      const s = t+j*length/(10*bays)
      const a = point(s-0.035,0.16), c = point(s+0.035,0.16)
      const d = point(s+0.035,2.08), e = point(s-0.035,2.08)
      b.face('metal',a,c,d,e)
      b.face('metal',e,d,c,a)
    }
  }
}

// 远处行道树简化为树干、两根分枝和三簇树冠。落叶树与林道一起在雪天退冠。
function streetTree(b:ModelBuilder,x:number,z:number,k:number,deciduous:boolean) {
  const h = walkY+0.04
  b.box('bark',x,h+2.35*k,z,0.32*k,4.7*k,0.32*k)
  if(b.pixel && deciduous)b.box('limewash',x,h+0.58,z,0.35*k,1.16,0.35*k)
  const lean = 0.65*Math.sin(z*5)
  for(const s of [-1,1]){
    const a = x+s*1.25*k, c = z+s*lean
    b.panel('bark',x,z,a,c,h+2.7*k,h+2.98*k,0.14*k,(1.62+0.33*s)*k)
    b.crown(s<0?'foliage':'leaf',a,h+(4.72+s*0.24)*k,c,2.12*k,1.92*k,2.81*k,z+s,deciduous)
  }
  b.crown('leaf',x+lean,h+6*k,z+0.14,2.45*k,2.1*k,2.32*k,x,deciduous)
}

function paving(b:ModelBuilder) {
  // 与北门现有底板共用最东侧的三个折点，过街车道在两侧人行道之间直接续铺。
  b.slab('road',[...northBoundary.slice(-4),[eastEdge,south],[farEdge,south],[farEdge,northEdge]],groundBed,road)
  const stone = b.pixel?'metroStone':'stone'
  const near = mid-halfRoad-7.5, far = mid+halfRoad+7.5
  b.slab(stone,[[185,-407.85],[200,-407.85],[210,-402],[near,-394],[near,driveN-3],
    [near-1,driveN-1],[near-3,driveN],[eastEdge,driveN],eastCorner,brickCorner,[185,-399.62]],road,walkY)
  b.slab(stone,[[far,-394],[far+5,-402],[farFence,-406],[farFence,driveN],
    [far+3,driveN],[far+1,driveN-1],[far,driveN-3]],road,walkY)
  for(const [x,s] of [[near,-1],[far,1]]){
    b.slab(stone,[[x,south],[x,driveS+3],[x+s,driveS+1],[x+s*3,driveS],[x+s*12,driveS],[x+s*12,south]],road,walkY)
    // 两侧门前车道都留开口。近侧没有砖柱，过东北角与北门段最后的砖柱相接。
    const edge = x+s*12
    ironFence(b,s<0?eastCorner:[edge,northEdge],[edge,gateZ-10],s<0)
    ironFence(b,[edge,gateZ+6],[edge,south])
    for(let i=-4;i<=4;i++) b.box('trim',x+s*5.65,road+0.012,gateZ+i*1.03,2.85,0.024,0.48)
  }
  ironFence(b,brickCorner,eastCorner,true)

  // 东区仅接到引道下方的铺地与出口，桥下近侧不布树。
  const landingX = 2*mid-schoolX
  b.slab('grass',[[farFence,northEdge],[farEdge,northEdge],[farEdge,schoolZ-7],
    [landingX+6,schoolZ-7],[landingX+4,schoolZ-12],[farFence,schoolZ-12]],road,walkY)
  b.slab('paving',[[farFence,schoolZ-12],[landingX+4,schoolZ-12],[landingX+6,schoolZ-7],
    [farEdge,schoolZ-7],[farEdge,driveN],[farFence,driveN]],road,walkY)
  b.slab('paving',[[farFence,driveS],[farEdge,driveS],[farEdge,driveS+4],[farFence,driveS+4]],road,walkY)
  b.slab('grass',[[farFence,driveS+4],[farEdge,driveS+4],[farEdge,south],[farFence,south]],road,walkY)
  for(let z=northEdge+6;z<schoolZ-15;z+=9){
    const x = farEdge-6+2.3*Math.sin(z)
    streetTree(b,x,z,1.05+0.15*Math.cos(z),false)
    if(z<deckZ-7) b.crown('foliage',farFence+3.3,walkY+1.12,z,2.75,1.42,4.68,0)
  }
  b.box('stone',farEdge-3.75,walkY+0.095,schoolZ+5,2.65,0.19,2.65)
  b.box('grass',farEdge-3.75,walkY+0.19,schoolZ+5,2.24,0.08,2.24)
  for(const z of [schoolZ-14,schoolZ+5,south-4]) cedar(b,farEdge-3.75,walkY,z,0.92)
}

// 86：两侧红色骑行道与机动车道之间有狭长分隔绿带。桥下留出两处承台。
function boulevard(b:ModelBuilder) {
  const yellow = b.pixel?'brass':'trim'
  const north = northEdge+20
  const bands = [[north,driveN-4],[driveS+4,south]]
  const depth = south-north, middle = (north+south)/2
  b.box('stone',mid,road+0.09,middle,0.55,0.18,depth)
  b.box('metal',mid,road+0.81,middle,0.08,0.085,depth)
  for(let z=north;z<south;z+=4) b.box('metal',mid,road+0.47,z,0.085,0.74,0.085)
  for(const s of [-1,1]){
    const edge = mid+s*halfRoad, green = edge+s*2.25
    b.box(yellow,mid+s*0.46,road+0.013,middle,0.15,0.026,depth)
    // 机动车道标线每段只保留朝上的面，避免为重复的薄片生成侧墙。
    for(const d of [3.65,6.85,10.05]){
      const x = mid+s*d, h = road+0.018
      for(let z=north+4;z<south-3;z+=9){
        b.face('trim',new Vector3(x-0.075,h,z),new Vector3(x-0.075,h,z+3),
          new Vector3(x+0.075,h,z+3),new Vector3(x+0.075,h,z))
      }
    }
    for(const [a,c] of bands){
      const z = (a+c)/2
      b.box('trim',edge-s*0.28,road+0.012,z,0.14,0.024,c-a)
      b.box(b.pixel?'officeBrick':'seam',edge+s*6,road+0.015,z,3,0.03,c-a)
      b.box('stone',green,road+0.075,z,4.5,0.15,c-a)
      for(const [lo,hi] of [[a,Math.min(c,deckZ-4.6)],[Math.max(a,deckZ+4.6),c]]){
        if(hi<=lo)continue
        b.box('grass',green,walkY+0.027,(lo+hi)/2,4.12,0.054,hi-lo)
        b.box('foliage',green,walkY+0.26,(lo+hi)/2,3.4,0.45,hi-lo-0.4)
        for(let d=lo+2;d<hi-1;d+=4.3)
          b.crown('leaf',green,walkY+0.41,d,1.67,0.68+0.22*Math.cos(d),1.91,d)
      }
    }
    // 树池居中。各方向均需避开校园引道、社会引道及门前转弯区。
    const center = s<0?publicX:2*mid-publicX
    for(let z=north+7;z<south-3;z+=8.4){
      if ((z>publicZ-5 && z<schoolZ-6)||Math.abs(z-gateZ)<11)continue
      const x = center+s*0.95
      b.box('grass',x,walkY+0.018,z,1.87,0.036,1.89)
      streetTree(b,x,z,0.95+0.11*Math.cos(x+z),true)
    }
    for(let z=north+8;z<driveN-6;z+=32){
      if(Math.abs(z-deckZ)<12)continue
      b.box('metal',green,walkY+4.5,z,0.17,9,0.17)
      b.box('metal',green-s*1.82,walkY+9,z,3.8,0.16,0.24)
      b.box(b.pixel?'lamp':'trim',green-s*3.4,walkY+8.87,z,1.33,0.15,0.41)
    }
  }
}

export function cityStreet(b:ModelBuilder) {
  paving(b)
  boulevard(b)
}
