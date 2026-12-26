import { Vector2, Vector3, SplineCurve } from 'three'
import { cedar, groveTree, tree } from './grove'
import { at, landingEnd } from './lakePlan'
import { courtRoadY, eastEdge, eastSite, eastYard, field, groundBed, lawnJoin, walkY as y, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

const road=y-0.15, pavement=y+0.008
const gate=eastSite.gateZ
const round=(pts:P[],n:number):P[]=>new SplineCurve(pts.map(p=>new Vector2(...p)))
  .getSpacedPoints(n).map(p=>[p.x,p.y])

// 从上批双排行道树中间出发，沿湖转弯，在分流岛北侧并入东门大道。
const bend=round([[177,-32],[176,-13],[171,8],[160,26],[144,41],[126,53],[110,62],[102.8,67.6],[100,73]],40)
const loop:P[]=[...bend,[100,75],[100,78],[100,82],
  ...round([[100,82],[98,90],[92,97],[79,103],[65,105],[54,105]],16).slice(1)]
function parallel(path:P[],d:number):P[]{
  return path.map(([x,z],i)=>{
    const [a,c]=path[i-1]??path[i], [u,v]=path[i+1]??path[i]
    const k=d/Math.hypot(u-a,v-c)
    return [x+(v-c)*k,z-(u-a)*k]
  })
}
function edge(d:number){
  const line=parallel(loop,d)
  line[0]=[177+d,-32]
  line[line.length-1]=[54,105+d]
  return line
}
const outside=edge(7), inside=edge(-7)
export const shoreEdge:P[]=[...inside.slice(1,bend.length+1),[field.e,76]]
// 馆后草坪高于环路，沿湖侧和大道侧都用缓坡过渡。
export const rearLawn:P[]=[lawnJoin,[88.5,69],[88.5,81],[85,84],[50,84]]
const slopeFoot:P[]=[lawnJoin,[92,69],[field.e,field.s-field.cut],[field.e-field.cut,field.s],[50,field.s]]
const pointAt=(line:P[],z:number):P=>{
  const i=line.findIndex(p=>p[1]>=z)
  const a=line[i-1],b=line[i]
  return [a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z]
}
const gateWalk=gate-8.7
const foot=pointAt(inside,11)
const cross=pointAt(loop,68)
const paving:P[]=[pointAt(inside,63.9),[98.2,62.1],[95.4,58.1],[96.2,54.76]]
const pathA:P[]=[pointAt(outside,87),[110.4,90],[113.1,99],[112.8,gateWalk]]
const pathB:P[]=[pointAt(outside,98),[100.6,101],[97.5,105],[96.2,gateWalk]]
const laneHalfWidth=4.2

function lamp(b:ModelBuilder,x:number,z:number){
  b.cylinder('metal',x,y+3,z,0.061,0.11,6,6)
  b.box('metal',x,y+6,z,0.55,0.15,0.53)
  b.box(b.pixel?'lamp':'trim',x,y+5.88,z,0.47,0.12,0.46)
  b.box(b.pixel?'officeBrick':'stone',x,y+3.84,z+0.4,0.08,1.4,0.67)
}
function pit(b:ModelBuilder,x:number,z:number,k:number,ang=0){
  b.box('grass',x,y+0.02,z,1.56,0.036,1.54,ang)
  groveTree(b,x,y+0.038,z,k)
}

function roads(b:ModelBuilder){
  const curb=b.pixel?'brass':'stone'
  const brick=b.pixel?'bankBrick':'paving'
  const band=(mat:Finish,a:P[],c:P[],h:number)=>b.slab(mat,[...a,...c.toReversed()],road,h)
  // 地台与馆后侧的折角共边，车行面整块铺底。
  b.slab('road',[[170,-32],[eastEdge,-32],[eastEdge,eastSite.south],[40,eastSite.south],
    [40,field.s],[41,field.s],[41,84],...rearLawn.toReversed(),...shoreEdge.toReversed()],groundBed,road)
  const atHeight=([x,z]:P,h:number)=>new Vector3(x,h,z)
  for(let i=1;i<rearLawn.length;i++){
    b.face('grass',atHeight(rearLawn[i-1],0),atHeight(rearLawn[i],0),
      atHeight(slopeFoot[i],y),atHeight(slopeFoot[i-1],y))
  }
  const divider=outside.findIndex(([,z])=>z>=gateWalk)
  b.slab('grass',[...outside.slice(0,divider),[outside[divider-1][0],gateWalk],[185,gateWalk],
    [185,eastSite.schoolZ],[eastEdge,eastSite.schoolZ],[eastEdge,-32]],road,y)
  b.slab('grass',[[54,gate+8.7],[eastEdge,gate+8.7],[eastEdge,eastSite.south],[54,eastSite.south]],road,y)
  b.slab('grass',[[54,field.s],slopeFoot[3],slopeFoot[2],shoreEdge.at(-1)!,
    ...inside.slice(bend.length)],road,y)

  // 分流岛的圆头、内侧人行道和红砖步道共用弯道外缘。
  const upper=edge(laneHalfWidth), lower=edge(-laneHalfWidth)
  const arc:P[]=Array.from({length:11},(_,i)=>{
    const a=Math.PI*i/10
    return [54-2*Math.sin(a),111.2-2*Math.cos(a)]
  })
  const tip:P[]=[...upper,...arc.slice(1),[eastEdge,gate-4.8]]
  b.slab(brick,[...tip,[eastEdge,gateWalk],[outside[divider-1][0],gateWalk],
    ...outside.slice(0,divider).reverse()],road,pavement)
  b.slab(brick,[[185,gateWalk],[185,eastSite.schoolZ],[eastEdge,eastSite.schoolZ],[eastEdge,gateWalk]],road,pavement)
  b.slab(brick,[[54,gate+4.8],[eastEdge,gate+4.8],[eastEdge,gate+8.7],[54,gate+8.7]],road,pavement)
  band(brick,lower,inside,pavement)
  b.panel('road',45.5,84,45.5,field.s,groundBed,courtRoadY,9,road-courtRoadY)
  for(const x of [41.14,49.86]) b.panel('stone',x,84,x,field.s,courtRoadY,0.055,0.28,road-courtRoadY)
  b.panel(curb,45.5,92,45.5,100,road,road+0.023,0.14)
  b.panel(curb,45.5,124,45.5,134,road,road+0.023,0.14)
  // 西侧开口连通校友林，砖边只沿路口两端收口。
  b.slab(brick,[[40,89],[41,89],[41,111],[40,111]],road,pavement)
  b.slab(brick,[[40,125],[41,125],[41,134],[40,134]],road,pavement)
  b.slab(brick,[[50,89],[54,89],[54,100.8],[50,99]],road,pavement)
  b.slab(brick,[[50,124.6],[54,122.8],[54,134],[50,134]],road,pavement)
  for(const sign of [-1,1]){
    const lips=edge(sign*4.4), rim=edge(sign*4.2)
    const row=edge(sign*5.64)
    for(let i=1;i<loop.length;i++){
      const [x,z]=row[i], [a,c]=row[i-1], mid=(z+c)/2
      const opening=Math.abs(mid-(sign<0?65:71))<2.2 || (sign>0 && mid>74 && mid<82)
      if(!opening)band(curb,rim.slice(i-1,i+1),lips.slice(i-1,i+1),y+0.055)
      if(opening || i%2 || (sign<0 && (Math.abs(z-11)<3 || z>58&&z<71))
        || (sign>0 && (z>67&&z<82 || Math.abs(z-87)<3 || Math.abs(z-99)<3 || x<82)))continue
      pit(b,x,z,0.96+0.15*Math.sin(i+sign),Math.atan2(c-z,x-a))
      if((i+sign)%6===1)lamp(b,x+0.35*(a-x),z+0.35*(c-z))
    }
  }
  for(let i=1;i<loop.length;i++){
    const z=loop[i][1]
    if(z<65||z>71)b.panel(curb,...loop[i-1],...loop[i],road,road+0.023,0.14)
  }
  for(let j=1;j<arc.length;j++)b.panel(curb,...arc[j-1],...arc[j],road,y+0.055,0.2)
  for(const s of [-1,1]){
    const z=gate+s*4.8
    for(const [a,c] of [[54,64],[68,185],[189,203]])b.panel(curb,a,z,c,z,road,y+0.055,0.21)
    for(let i=0;i<17;i++){
      const x=57+7.5*i
      if(Math.abs(x-66)<3 || s<0&&(Math.abs(x-96.2)<2.4||Math.abs(x-112.8)<2.5))continue
      pit(b,x,z+s*0.98,1.08+0.13*Math.cos(x+s))
      if(i%4===0)lamp(b,x+2.34,z+s*0.98)
    }
  }
  b.panel(curb,55,gate,184.6,gate,road,road+0.018,0.15)
  for(const x of [66,187]){
    for(let i=-5;i<=5;i++)b.box('trim',x,road+0.018,gate+i*0.87,3.5,0.034,0.41)
  }
  for(let i=-4;i<=4;i++) b.box('trim',cross[0]+i*0.74,road+0.017,68+i*0.58,0.43,0.033,3.5,-0.66)
  for(let i=0;i<19;i++)b.box(i%2?'shadow':curb,71,road+0.049,gate+(i-9)*0.48,0.46,0.1,0.48)
}

// 49、54 的石板与连续弯路不同。57 和 60 两处支路从大道回看分别对应 67 和 66。
function footways(b:ModelBuilder){
  const end=at(landingEnd+10.2)
  const stones=round([end,[148,13.2],[155,14.4],foot],19)
  for(let i=1;i<stones.length;i++){
    const [x,z]=stones[i-1],[a,c]=stones[i]
    b.box('stone',(x+a)/2,y+0.046,(z+c)/2,0.65,0.092,1.4,Math.atan2(z-c,a-x)+0.07*Math.sin(i))
  }
  for(const [points,w,mat] of [[pathA,2.4,'bankBrick'],[pathB,2.05,'metroStone'],[paving,2.24,'forestStone']] as const){
    const center=round(points,16)
    const zone=(a:number,c:number)=>[...parallel(center,a),...parallel(center,c).reverse()]
    b.slab(b.pixel?mat:'paving',zone(-w/2,w/2),y,y+0.036)
    for(const side of [-1,1])b.slab('stone',zone(w*side/2,side*(w/2+0.11)),y,y+0.065)
  }
  const {west,entryZ}=eastYard
  b.slab('paving',[pointAt(outside,entryZ-3),[west,entryZ-3],[west,entryZ+3],
    pointAt(outside,entryZ+3),pointAt(outside,entryZ)],y,y+0.01)
}

export function bamboo(b:ModelBuilder,x:number,z:number,k:number,base=y){
  // 53、55：秆脚露空，枝叶向外披散。错开竹节、叶梢的高度，冬天仍然留绿。
  for(let j=0;j<7;j++){
    const angle=2.4*j+z, dx=Math.cos(angle), dz=Math.sin(angle)
    const r=0.44+j*0.13, u=x+dx*r, v=z+dz*r
    const h=k*(4.95+0.97*Math.sin(x*z+j*1.8))
    b.box(j%3?'leaf':'foliage',u,base+h/2,v,0.094,h,0.094)
    if(b.pixel)for(const s of [0.2,0.38,0.56])
      b.box('foliage',u,base+s*h,v,0.122,0.071,0.122)
    b.crown('foliage',u,base+h*0.86,v,0.79,1.58*k,0.77,angle)
    b.crown(b.pixel&&j%3===0?'leafSun':'leaf',u+0.55*dx,base+h*0.91,v+0.55*dz,0.77,0.98*k,0.75,j)
  }
}

function garden(b:ModelBuilder){
  const {west,east,north,south}=eastYard
  for(const [x,z] of [[110,73],[113,73.3],[116,72.4],[119,72.7],[122,72.8],[125,73.5],[128,73.4],
    [110,82.8],[113,83.4],[116.5,83],[120,82.6],[123.5,83],[127,82.8],
    [120.7,88],[120.4,92],[121,96],[120,100.5],[120.4,105],
    [133,62.8],[137,62],[141,60],[153,61],[157,62],[162,62],[174,62],[177,61],
    [183.4,66],[183.6,77],[183,91]]){
    bamboo(b,x,z,1+0.13*Math.sin(z))
  }
  // 湖边仅在两端成簇，避开通木桥的踏石与临水弯路。
  for(const [x,z] of [[149,20],[146,21],[144,25]])bamboo(b,x,z,0.91)
  for(const [x,z] of [[82,57],[84,59],[87,59]])bamboo(b,x,z,0.94,0)
  for(let z=-16;z<=107;z+=5.3){
    for(let x=62;x<184;x+=5.75){
      const u=x+1.18*Math.sin(z+x),v=z+0.96*Math.cos(x*3)
      if(u<pointAt(outside,v)[0]+2.4 || (u>west-2.4&&u<east+2.4&&v>north-2.4&&v<south+2.4))continue
      if(u>106&&u<131&&v>73&&v<84 || v>96&&u>182 || v>93&&v<105&&u>127&&u<166)continue
      if([pathA,pathB].some(line=>line.some(([a,c])=>Math.hypot(a-u,c-v)<4.6))) continue
      const k=1.1+0.22*Math.cos(x+z)
      if(u>113&&Math.sin(u*v)>0.26)cedar(b,u,y,v,k)
      else if(u>115&&Math.sin(u+v)<-0.73)tree(b,u,y,v,k)
      else groveTree(b,u,y,v,k)
      if(Math.cos(x*v)<0.16)b.crown('foliage',u-0.71,y+0.74,v+0.39,1.52,1.21,1.69,x)
    }
  }
  for(let x=130;x<180;x+=6.3)cedar(b,x,y,105.5+Math.sin(x)*0.72,0.87+0.21*Math.cos(x))
  for(let x=58;x<200;x+=5.9)groveTree(b,x,y,130.55,1+0.16*Math.cos(x))
  for(const [x,z] of [[168,-9],[162,3],[158,9],[141,23],[133,29],[128,40],[105,56],[92,57],[85,92],[91,107],[104,103]]){
    if(z<80)groveTree(b,x,y,z,1.04+0.11*Math.sin(z))
    else cedar(b,x,y,z,0.92)
  }
}

export function lakeRoad(b:ModelBuilder){
  roads(b)
  footways(b)
  garden(b)
}
