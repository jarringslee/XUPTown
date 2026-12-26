import { cedar, groveTree, tree } from './grove'
import { courtY } from './fanPlaza'
import { eastCorner, eastEdge, gardenWalkLength, gardenWalkPoint, groundBed, walkY, type PlanPoint as P } from './layout'
import { nextBend, outer, roadJoin } from './northCampus'
import { forestPath } from './forestPath'
import type { ModelBuilder } from './model'

const roadY = walkY-0.15
const brickY = courtY+0.01
// 以靠大活一侧的步道内缘为基准，起点复用转盘东口最后一段，终点留给湖东环道。
const verge: P[] = [outer.at(-1)!,nextBend,[151,-208],[158,-196],[165,-176],
  [168.5,-155],[170,-132],[170,-103],[170,-78],[170,-54],[170,-32]]
export const lawnEdge: P[] = verge.slice(1)
function offset(d:number): P[] {
  return verge.map(([x,z],i)=>{
    if(!i)return roadJoin(d)
    const [a,c]=verge[i-1], [u,v]=verge[i+1]??verge[i]
    const k=d/Math.hypot(u-a,v-c)
    return [x+(v-c)*k,z-(u-a)*k]
  })
}

function ringRoad(b:ModelBuilder){
  const curb=b.pixel?'brass':'stone'
  // 原地台的东边缘现在位于草坪内部，车道只铺到共用接缝。
  b.slab('road',[verge[0],roadJoin(14),eastCorner,[eastEdge,-32],...verge.slice(1).reverse()],groundBed,roadY)
  const east=offset(14)
  b.slab('grass',[...east,[eastEdge,-32],eastCorner],roadY,walkY)
  const middle=offset(7)
  for(let i=1;i<middle.length;i++){
    const [x,z]=middle[i-1], [u,v]=middle[i]
    if(x===177&&z===-78) {
      b.panel(curb,x,z,x,-76.5,roadY,roadY+0.024,0.15)
      b.panel(curb,x,-71.5,u,v,roadY,roadY+0.024,0.15)
    } else b.panel(curb,x,z,u,v,roadY,roadY+0.024,0.15)
  }
  for(const side of [0,14]){
    const sign=side===0?1:-1
    const near=offset(side), edge=offset(side+sign*2.8), row=offset(side+sign*1.32)
    b.slab(b.pixel?'bankBrick':'paving',[...near,...edge.toReversed()],roadY,walkY+0.008)
    const lip=offset(side+sign*2.59)
    const band=(i:number,from:number,to:number)=>{
      const pt=(line:P[],t:number):P=>[line[i][0]+(line[i+1][0]-line[i][0])*t,line[i][1]+(line[i+1][1]-line[i][1])*t]
      b.slab(curb,[pt(edge,from),pt(edge,to),pt(lip,to),pt(lip,from)],roadY,walkY+0.054)
    }
    for(let i=0;i<row.length-1;i++){
      const [x,z]=row[i], [u,v]=row[i+1]
      const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/7.6))
      const gap=z===-78
      if(gap) {band(i,0,1.25/24);band(i,6.75/24,1)}
      else if(i!==0)band(i,0,1)
      for(let j=0;j<n;j++){
        const t=(j+0.5)/n, px=x+(u-x)*t, pz=z+(v-z)*t
        if(i===0||Math.abs(pz+74)<4.4|| (side && Math.abs(pz+112)<3.2))continue
        b.box('grass',px,walkY+0.024,pz,1.38,0.032,1.42,Math.atan2(z-v,u-x))
        groveTree(b,px,walkY+0.04,pz,0.96+0.16*Math.sin(i*32+j+side))
        if((i+j+side/14)%3===1) streetLight(b,px,pz+1.42)
      }
    }
  }
  // 04、05 和 41：砖路与大活东通道分别对着两组过街线。
  const [cx,cz]=roadJoin(7), [u,v]=roadJoin(8)
  for(let i=-4;i<=4;i++){
    b.box('trim',177+i*0.93,roadY+0.013,-74,0.45,0.026,3.76)
    b.box('trim',cx+i*(u-cx)*0.93,roadY+0.013,cz+i*(v-cz)*0.93,3.55,0.026,0.45,-Math.atan2(u-cx,cz-v))
  }
}

function streetLight(b:ModelBuilder,x:number,z:number){
  b.cylinder('metal',x,walkY+2.9,z,0.086,0.124,5.8,6)
  b.box('metal',x,walkY+5.87,z,0.62,0.18,0.56)
  b.box(b.pixel?'lamp':'trim',x,walkY+5.71,z,0.49,0.15,0.43)
  b.box(b.pixel?'officeBrick':'stone',x,walkY+3.9,z+0.4,0.07,1.45,0.66)
}

function openLawn(b:ModelBuilder){
  // 斜向砖路延长到扇面，树池只在园口、弧路和路口之外布置。
  b.panel(b.pixel?'bankBrick':'paving',...gardenWalkPoint(-3.2),...gardenWalkPoint(gardenWalkLength),walkY,brickY,5.4)
  for(let i=0;i<14;i++){
    const d=7.6*i+5
    for(const side of [-1,1]){
      if(side===1 && (Math.abs(d-25)<4||Math.abs(d-63)<4))continue
      const [px,pz]=gardenWalkPoint(d,side*5.04)
      groveTree(b,px,walkY,pz,0.95+0.14*Math.sin(5*d))
    }
  }
  // 与航拍一致，草坪中央保留大片空隙，常绿组团集中在边线和转盘口。
  const pines:P[]=[[32,-187],[39,-192],[51,-180],[56,-177],[60,-185],[69,-179],
    [74,-186],[86,-173],[90,-184],[97,-186],[109,-202],[115,-209],[51,-239],[57,-233],
    [60,-244],[72,-237],[82,-213],[99,-217],[65,-160],[50,-159],[58,-153]]
  for(const [x,z] of pines)cedar(b,x,walkY,z,0.89+0.25*Math.sin(x*z))
  for(const [x,z] of [[23,-196],[34,-215],[45,-207],[52,-221],[68,-193],[76,-226],
    [103,-211],[82,-176],[71,-165],[28,-178],[93,-202],[47,-165],[119,-219]]){
    tree(b,x,walkY,z,0.69+Math.sin(x)*0.2)
    b.crown('leaf',x+2,walkY+0.7,z+1.4,1.23,0.86,1.34,x)
  }
  for(let i=0;i<7;i++)groveTree(b,15.6,walkY,-170-i*7.35,1+0.12*Math.sin(i))
  for(const [x,z] of [[78,-159],[84,-166]]){
    b.cylinder('stone',x,walkY+0.41,z,0.2,0.33,0.82,8)
    b.cylinder('trim',x,walkY+0.86,z,0.89,0.89,0.14,12)
    for(const s of [-1,1]){
      b.box('stone',x+s*1.1,walkY+0.23,z+s*0.85,0.5,0.46,1.61,0.69)
      b.box('deck',x+s*1.1,walkY+0.5,z+s*0.85,0.6,0.09,1.71,0.69)
    }
  }
}

function hallLane(b:ModelBuilder){
  b.box(b.pixel?'bankBrick':'paving',157.5,(walkY+courtY)/2,-74,25,courtY-walkY,6.6)
  for(const z of [-75.4,-72.6]){
    b.cylinder('stone',168,courtY+0.06,z,0.32,0.43,0.12,10)
    b.crown('stone',168,courtY+0.42,z,0.39,0.39,0.39,z)
  }
  for(const direction of [-1,1]){
    const z=-74+direction*4.85
    for(let i=0;i<5;i++){
      const x=147.6+4.82*i
      groveTree(b,x,walkY,z,1+0.17*Math.cos(x))
      for(let j=0;j<4;j++){
        const h=2.62+Math.cos(x*j+direction)
        const px=x+j-1.8,pz=z+direction*1.75
        b.cylinder('bark',px,walkY+h/2,pz,0.065,0.09,h,5)
        b.crown('foliage',px,walkY+h,pz,1.5,1.92,1.38,x+j)
        b.crown('leaf',px+0.28,walkY+h+0.89,pz,1.15,1.3,1.08,x+j)
      }
    }
  }
  // 廊架与车道之间延续密林，给方柱和廊下长凳留出空地。
  for(const [x,z] of [[151,-147],[156,-155],[160,-151],[162,-139],[162,-160],
    [154,-165],[152,-174],[151,-180],[144,-186],[138,-189],[133,-204],[128,-199]]){
    if(x>149)tree(b,x,walkY,z,1.04+0.19*Math.sin(z))
    else cedar(b,x,walkY,z,0.95)
  }
  for(let x=149;x<169;x+=6.6)for(let z=-128;z<=-38;z+=7.5){
    const px=x+Math.sin(x*z), pz=z+Math.sin(z*3)
    if(Math.abs(pz+74)<10 || z>-55) continue
    if(z< -100 || x>161) tree(b,px,walkY,pz,0.91+Math.sin(z)*0.24)
    else cedar(b,px,walkY,pz,1.12)
  }
}

export function eastCampus(b:ModelBuilder){
  ringRoad(b)
  openLawn(b)
  hallLane(b)
  forestPath(b)
}
