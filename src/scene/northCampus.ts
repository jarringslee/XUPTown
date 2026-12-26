import type { ModelBuilder } from './model'
import { eastCorner, eastFenceX, campusWest, northEdge, westCornerPost, yardY, ringJoin, groundBed, walkY, type PlanPoint as P } from './layout'
import { ringRim } from './roundabout'
import { parkingPoint } from './northParking'
import { northGate } from './northGate'
import { offices } from './offices'
import { northGardens } from './northGardens'
import { groveTree } from './grove'

const roadY = walkY-0.15

// 过街口两边共用同一个斜截面，弯道的中线、两侧步道和绿地在此对齐。
export const outer:P[] = [ringRim[0],[57,-254],[72,-248],[90,-239],[109,-229],[124,-224],[137,-220]]
export const nextBend:P=[144,-215]
export function roadJoin(distance:number):P{
  const [x,z]=outer.at(-1)!, [u,v]=outer.at(-2)!
  const dx=nextBend[0]-u,dz=nextBend[1]-v
  const k=distance/Math.hypot(dx,dz)
  return [x+dz*k,z-dx*k]
}
const curve:P[] = [[45.15,-263],[58,-261],[74,-255],[93,-246],[111,-236],[125,-231],roadJoin(7)]
// 西缘沿教学楼前预留路口绕行，等 A、B 楼接入时沿同一条边续铺。
export const westRim:P[] = [
  [-88,-302],[-106,-305],[-117,-315],[-132,-349],[-162,-337],[-202,-322],
  [-224,-318],[-228,-314],[-212,-285],[-194,-261],[-277,-261],
  [campusWest,westCornerPost[1]],[campusWest,northEdge],
]
export const northBoundary:P[] = [
  ...westRim,
  [174,northEdge],[186,-410],[193,-400],eastCorner,
]

// 绿地边沿同时决定人行道和行道树的留空。路缘向里退，转角使用两条偏移线的交点。
function inset(points:P[],distance:number,closed=true) {
  const winding = closed ? Math.sign(points.reduce((sum,[x,z],i)=>{
    const [u,v]=points[(i+1)%points.length]
    return sum+x*v-u*z
  },0)) : 1
  const normals=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length]
    const f=winding / Math.hypot(x-u,z-v)
    return [(z-v)*f,(u-x)*f]
  })
  return points.map(([x,z],i):P=>{
    const [a,c]=normals[!closed && i===0 ? 0 : (i+points.length-1)%points.length]
    const [d,e]=normals[!closed && i===points.length-1 ? i-1 : i]
    const f=distance/(1+a*d+c*e)
    return [x+(a+d)*f,z+(c+e)*f]
  })
}

const ringPath:P[]=[[130,-235.6],[114,-242]]
const plots:P[][]=[
  // 西侧林地退到停车场东侧人行道，保留通往双环花园的斜路。
  [[-108,-395],[-66,-395],[-55,-364],[-55,-358],[-80,-331],
    parkingPoint(59,15.6),parkingPoint(1,15.6)],
  [[-82,-317],[-51,-354],[-46,-355],[-16,-342],[-11.15,-336],[-11.15,-315],[-18,-305],[-26,-303],[-36,-295],[-39,-293]],
  // 行政楼前分岔的三角树带。
  [[55,-359],[61,-375],[66,-378],[96,-378],[96,-362],[85,-360],[68,-354],[57,-355]],
  // 进校左手的草坪，北侧靠西的大屏、东侧附楼南面的林间道都位于这一片。
  [[11.15,-315],[11.15,-336],[14,-340],[44,-351],[61,-353],[69,-352],[71,-343],[73,-322],[84,-308],
   [93,-306],[104,-308],[117,-312],[153,-320],[166,-331],[166,-363],[153,-371],[138,-373],[134,-380],[180,-379],
   [eastFenceX(-382),-382],eastCorner,roadJoin(14),roadJoin(11.2),...ringPath,[94,-252],[76,-261],[60,-267],[47,-270],
   [43,-280],[34,-295],[24,-302],[18,-305]],
]

// 27、29、31：楼北的草地直接贴墙，不沿着主楼再围一圈人行道。
// 北翼入口保留通往停车场的短平台，西南侧竹丛和连廊出口留空。
const pavement = 2.8
const lawns = plots.map(p=>inset(p,pavement))
lawns[2].splice(3,1,[96,-375.2],[106,-378],[112,-378],[112,-374.8],[107.7,-374.8],[107.7,-365.4],[97,-365.4])
lawns[3].splice(6,12,[72.5,-335],[77,-320],[83,-314],[92.5,-311],[92.5,-321],[94.9,-321],
  [111,-320],[131,-316],[149,-319],[162,-330],[162,-346],[121.7,-346],[121.7,-374.8],
  [117.4,-374.8],[117.4,-378],[124,-378],[139,-377])

// 只在停车场和环道侧留人行道。铁栏内侧与林道北面都是连续草地。
const border:P=[eastFenceX(-379),-379]
lawns[3].splice(24,4,border,eastCorner,roadJoin(14))

// 47、48：南端两侧分别求与人行道内缘的交点，砖路不盖住灰砖和黄路缘。
const [[ax,az],[bx,bz]]=ringPath
const slope=(bz-az)/(bx-ax)
const vergeZ=(x:number)=>az+slope*(x-ax)-pavement*Math.hypot(1,slope)
export const officeWalk:P[] = [[98,-321],[98,-316],[97,-306],[93,-295],[94,-286],[102,-278],[111,-265],[116,-249],[119,vergeZ(119)]]

function walkEdge(offset:number) {
  const edge=inset(officeWalk,offset,false)
  const [u,v]=edge[edge.length-2], [x,z]=edge[edge.length-1]
  const t=(vergeZ(u)-v)/(z-v-slope*(x-u))
  const endX=u+t*(x-u)
  edge[edge.length-1]=[endX,vergeZ(endX)]
  return edge
}
export function northCampus(b:ModelBuilder) {
  b.slab('road',[...northBoundary,roadJoin(14),...outer.slice(1).reverse(),...ringRim],groundBed,roadY)
  // 广场和车道分开铺。校外沿街留一条人行道，东侧停车场不与 B 口相通。
  b.slab('paving',[[-108,-408],[185,-408],[189,-402],[189,-375],[173,-369],[158,-370],
    [159,-360],[170,-350],[169,-330],[155,-318],[100,-305],[74,-305],[59,-347],[15,-339],
    [9,-334],[-9,-334],[-16,-340],[-64,-357],[-69,-387],[-104,-393],[-108,-395]],roadY,yardY)
  for(const [x,width] of [[(campusWest-24)/2,-24-campusWest],[104.5,161]])b.box('stone',x,walkY-0.085,-403.8,width,0.17,8.1)
  b.box('paving',0,yardY+0.008,-403.8,48,0.016,8.1)
  for(const side of [-1,1]) {
    b.box('paving',side*10.075,walkY-0.08,(ringJoin-338)/2,2.15,0.16,338+ringJoin)
    b.box('stone',side*9.13,walkY-0.06,(ringJoin-338)/2,0.26,0.19,338+ringJoin)
  }
  for(const points of plots) {
    b.slab(b.pixel?'brass':'stone',points,roadY,walkY)
    const inner=inset(points,0.22)
    if(points===plots[3])inner.splice(21,2,roadJoin(14),roadJoin(11.42))
    b.slab(b.pixel?'bankBrick':'paving',inner,walkY,walkY+0.027)
  }
  for(const lawn of lawns) b.slab('grass',lawn,roadY,walkY+0.09)
  // 林地沿车道的另一侧。支路中心线逐段共用弯道方向。
  const rim=outer.map(([x,z],i):P=>i?[x,z-2.8]:ringRim[1])
  rim[rim.length-1]=roadJoin(2.8)
  b.slab('paving',[...outer,...rim.reverse()],roadY,walkY)
  // 47–51：南侧人行道也有树池，下一段环路复用这排树。
  outer.slice(1).forEach(([x,z],i)=>{
    const [u,v]=outer[i]
    const count=Math.max(1,Math.round(Math.hypot(x-u,z-v)/8))
    for(let k=0;k<count;k++){
      const t=(k+0.5)/count, px=u+t*(x-u), pz=v+t*(z-v)-1.55
      b.box('grass',px,walkY+0.014,pz,1.38,0.028,1.22,Math.atan2(v-z,x-u))
      groveTree(b,px,walkY+0.028,pz,1.02+0.1*Math.sin(px))
    }
  })
  for (const line of [curve, [[-38,-286],[-65,-299],[-88,-315]], [[-88,-315],[-74,-334],[-51,-357]]] as P[][]) {
    line.slice(1).forEach(([x,z],i)=>b.panel(b.pixel?'brass':'trim',...line[i],x,z,roadY,roadY+0.024,0.15))
  }
  for(const [x,z] of [[0,-330],[0,-311]]) for(let i=-7;i<=7;i++)
    b.box('trim',x+i*1.13,roadY+0.012,z,0.52,0.024,3.15)
  b.slab(b.pixel?'brickWalk':'stone',[...walkEdge(-1.125),...walkEdge(1.125).reverse()],yardY,walkY+0.108)
  northGate(b)
  offices(b)
  northGardens(b, lawns, officeWalk)
}
