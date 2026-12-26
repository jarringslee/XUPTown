import { cedar, groveTree, tree } from './grove'
import { groveLimit, walkY, yardY, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'
import { motto, mottoCenter } from './gardenMotto'

const turf=walkY+0.09
// 全程 11、53–56。踏石分别绕过西侧灯杆、东侧大屏，端头贴近草坪边线。
const westStones:P[]=[[-50.8,-349.1],[-45,-342],[-41.6,-334.3],[-39,-324],
  [-39.5,-317],[-42.3,-310.1],[-46.6,-300.7]]
const eastStones:P[]=[[14.4,-330.5],[19,-331.8],[24,-334.9],[30,-338.6],
  [37,-341.5],[42,-341.4],[52,-340.4],[59,-341.2],[68,-346.6]]
const stones=[westStones,eastStones,[[-91,-376],[-66.64,-361.93]] as P[]]
const garden:P=[-63.2,-324.5]
function inside([x,z]:P,poly:P[]) {
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,c]=poly[i], [d,e]=poly[j]
    if((c>z)!==(e>z) && x < (d-a)*(z-c)/(e-c)+a) hit=!hit
  }
  return hit
}
function clear([x,z]:P,line:P[],distance:number) {
  return line.slice(1).every(([a,c],i)=>{
    const [u,v]=line[i], dx=a-u,dz=c-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    return Math.hypot(x-u-dx*t,z-v-dz*t)>distance
  })
}

// 西侧 12。用同一片砖面挖出中心和四个种植区，得到内外两圈与四条连接路。
function westGarden(b:ModelBuilder){
  const [cx,cz]=garden
  const point=(r:number,a:number):P=>[cx+r*Math.cos(a),cz+r*Math.sin(a)]
  const circle=(r:number)=>Array.from({length:48},(_,i)=>point(r,i*Math.PI/24))
  const beds:P[][]=[circle(1.72)]
  function bush(r:number,a:number){
    const [x,z]=point(r,a)
    const h=0.62+0.13*Math.sin(17*a)
    b.box('bark',x,turf+h/2,z,0.086,h,0.09)
    if(b.pixel)b.panel('bark',x,z,x+0.29*Math.cos(a),z+0.29*Math.sin(a),turf+0.23,turf+0.32,0.07,h*0.52)
    b.crown('foliage',x,turf+h*0.65,z,0.78,0.46,0.76,a*5,b.pixel)
  }
  for(let i=0;i<4;i++){
    const quadrant=i*Math.PI/2
    const arc=(r:number)=>{
      const span=Math.PI/4-Math.asin(0.56/r)
      return Array.from({length:11},(_,j)=>point(r,quadrant+span*(j/5-1)))
    }
    beds.push([...arc(5.64),...arc(2.88).reverse()])
    for(const r of [3.56,4.95]){
      const count=Math.round((r*Math.PI/2-1.12)/1.2)
      for(let j=0;j<count;j++) bush(r,quadrant+(j-(count-1)/2)*1.2/r)
    }
  }
  for(let i=0;i<5;i++)bush(0.86,i*Math.PI*2/5)
  // 西北侧与斜向人行道相切。入冬退去叶片，留低矮枝条与褐色落叶。
  b.extrude(b.pixel?'brickWalk':'paving',circle(6.86),walkY+0.02,turf+0.044,'y',beds)
  for(const bed of beds)b.slab('bark',bed,turf-0.01,turf+0.058)
  for(let i=0;i<3;i++)b.panel('foliage',-63+i*3,-316.6+i*3,-46-i*1.1,-309+i*2.55,turf,turf+1.1,1.38)
}

export function northGardens(b:ModelBuilder,plots:P[][],walk:P[]){
  // 每次重建使用同一批树位。边界成林，屏幕、主楼南面和回程路径留空。
  let seed=1224
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const roots:P[]=[]
  function plant(p:P,k:number,kind:'pine'|'green'|'bare'){
    const [x,z]=p
    // 连续的校界林带由 forestPath 排列，草坪散植也避开楼南弧阶。
    if(x>=groveLimit(z) || (x>99 && x<164 && z>=-330 && z< -312))return
    if(!plots.some(poly=>inside(p,poly))||!clear(p,walk,3.2))return
    if(roots.some(([u,v])=>Math.hypot(x-u,z-v)<4.2))return
    if(stones.some(line=>!clear(p,line,2.6)))return
    if(x<0 && (Math.hypot(x-garden[0],z-garden[1])<9.6 || Math.hypot(x+41,z+321)<3))return
    if(Math.hypot(x-mottoCenter[0],z-mottoCenter[1])<7 || (x>98 && x<126 && z< -345))return
    if(x>27 && x<44 && z< -329 || x>60 && x<93 && z< -307 && z> -350)return
    roots.push(p)
    if(kind==='pine') cedar(b,x,turf,z,k)
    else if(kind==='green') tree(b,x,turf,z,k,true)
    else groveTree(b,x,turf,z,k)
  }
  for(const points of plots) {
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i], [a,c]=points[(i+1)%points.length]
      const count=Math.floor(Math.hypot(x-a,z-c)/6.3)
      for(let j=0;j<count;j++){
        const t=(j+0.5)/count
        const p:P=[x+(a-x)*t,z+(c-z)*t]
        // 向草地内侧偏移树脚。
        for(const d of [-1,1]){
          const q:P=[p[0]+d*1.1*(z-c)/(count*6.3),p[1]+d*1.1*(a-x)/(count*6.3)]
          if(!inside(q,points))continue
          if(q[0]>74 && q[0]<151 && q[1]>-270 && rand()<0.46)continue
          if(q[0]<-66&&q[1]<-365)continue
          plant(q,0.88+0.32*rand(),Math.abs(q[0])<24?'green':'bare')
          break
        }
      }
    }
  }
  // 分开固定散植的种子，调整边缘树列时不移动其他区域的树。
  seed=3449918779
  for(let x=-108;x<199;x+=6.8) for(let z=-391;z< -230;z+=6.7){
    const p:P=[x+rand()*3.8,z+rand()*3.8]
    const dense=x>151 || z< -354 || (x>119 && z< -275)
    if(!dense && (rand()<0.77 || x<0 || x<49 && z< -310)) continue
    plant(p,0.77+rand()*0.59,rand()<0.39?'pine':rand()<0.43?'green':'bare')
  }
  // 补足屏幕背后的常青树与东侧林缘。中轴和南侧步道留空。
  for (const [x,z] of [[21,-319],[31,-327],[40,-324],[50,-332],[46,-319],[61,-317],
    [53,-303],[72,-287],[86,-301],[62,-282],[104,-291],[123,-300],[127,-288],[-47,-339],[-30,-323],[-74,-370]]){
    plant([x,z],1.24+0.19*rand(),x%2?'pine':'green')
  }
  for(const [x,z] of [[128,-370],[131,-364],[133,-359]])plant([x,z],0.98,'pine')
  westGarden(b)
  for(const line of stones)line.slice(1).forEach(([a,c],i)=>{
    const [x,z]=line[i],dx=a-x,dz=c-z
    const count=Math.round(Math.hypot(dx,dz)/1.16)
    for(let j=0;j<count;j++){
      const t=(j+0.5)/count
      const p:P=[x+dx*t,z+dz*t]
      if(plots.some(poly=>inside(p,poly)))
        b.box('stone',p[0],turf+0.016,p[1],1.1,0.08,0.8,Math.atan2(dx,dz))
    }
  })
  motto(b,turf)
  for(const x of [32,39])b.box('metal',x,turf+1.9,-335,0.43,3.8,0.56)
  b.box('metal',35.5,turf+4.6,-335,10.1,4.8,0.53)
  b.box('shadow',35.5,turf+4.6,-335.29,9.78,4.45,0.12)
  for(const [x,z] of [[-41,-321],[25,-333]]){
    b.cylinder('metal',x,turf+7,z,0.1,0.21,14,8)
    b.cylinder('roof',x,turf+14,z,1.37,1.2,0.33,12)
    b.cylinder(b.pixel?'lamp':'trim',x,turf+13.83,z,1.13,1.12,0.09,12)
  }
  for(const [x,z] of [[-59,-334],[-55,-333],[-51,-332],[44,-336],[47,-337],[50,-337],[51,-325],[45,-322],[58,-330]]){
    b.crown('foliage',x,turf+0.63,z,2.24,0.95,1.6,x)
    b.crown('leaf',x,turf+1.07,z,1.87,0.76,1.43,z)
  }
  for(const [x,z] of [[112,-274],[118,-267],[86,-289],[73,-269]]){
    for(const s of [-1,1]) b.box('metal',x+s*0.93,turf+0.26,z,0.22,0.52,0.64)
    b.box(b.pixel?'deck':'stone',x,turf+0.57,z,2.81,0.18,0.78)
  }
  // 39–42 的竹丛贴附楼东侧，留出连廊视线。
  const bed=0.24
  b.box('stone',93.7,bed-0.49,-327,2.38,0.9,12.62)
  b.box('grass',93.7,bed-0.04,-327,2.2,0.08,12.4)
  for(let i=0;i<26;i++){
    const x=92.8+rand()*1.9,z=-333+rand()*12,h=3+rand()*3
    b.box('foliage',x,bed+h/2,z,0.07,h,0.07)
    b.crown(i%2?'leaf':'foliage',x,bed+h,z,0.89,1.6,0.81,i)
  }
  for(const [x,z] of [[-109,-396],[-75,-396],[59,-396],[141,-396]]){
    for(let j=0;j<(x===-75?4:5);j++)groveTree(b,x+j*7.5,yardY,z,1.11)
  }
}
