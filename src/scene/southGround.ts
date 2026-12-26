import { Vector3 } from 'three'
import {
  avenue, collegeSide, courtRoadY, eastSite, groundBed, librarySouth,
  walkY, westBoundary, westCorner, type PlanPoint as P,
} from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

const { rear, rampEnd, east, crossX, kerb, farKerb }=librarySouth
const road=walkY-0.15
const west=(z:number)=>westBoundary(-z)
const entry=-avenue.start
const joinX=40
const lip=0.041
export const gardens: P[]=[[-70,crossX-4],[crossX+4,joinX]]
export const southLevel=(z:number)=>walkY*Math.min(1,Math.max(0,(z-rear)/(rampEnd-rear)))

// 馆后路转入东门大道有约半米落差。三处车道和校友林都在同一段缓坡上过渡。
function slope(b:ModelBuilder,mat:Finish,left:number,right:number,a:number,c:number,
  endLeft=left,endRight=right) {
  b.face(mat,new Vector3(left,a,rear),new Vector3(endLeft,c,rampEnd),
    new Vector3(endRight,c,rampEnd),new Vector3(right,a,rear))
}

function curb(b:ModelBuilder,line:P[],y:number){
  for(let i=1;i<line.length;i++){
    b.panel(b.pixel?'brass':'stone',...line[i-1],...line[i],y-0.159,y+lip,0.24)
  }
}

function descent(b:ModelBuilder,x:number,u=x){
  b.panel(b.pixel?'brass':'stone',x,rear,u,rampEnd,-0.16,lip,0.24,walkY)
}

// 西侧斜边延续长道人行道，东面留出馆西车道，南面沿黄路缘转角。
function pavedSquare(b:ModelBuilder){
  const paving=b.pixel?'squarePavers':'paving'
  const top:P[]=[
    [west(rear),rear],[west(2.4),2.4],[west(1.2)+0.43,1.2],[westCorner[0]+1.6,0.31],
    [westCorner[0]+3,0],[east-2,0],[east-0.65,0.48],[east,1.85],[east,rear],
  ]
  const bottom:P[]=[
    [west(rampEnd),rampEnd],[west(kerb-4),kerb-4],[west(kerb)+1.8,kerb-2.4],
    [west(kerb)+2.84,kerb-0.96],[west(kerb)+4.68,kerb-0.2],[west(kerb)+6.45,kerb],
    [east-3.6,kerb],[east-1.9,kerb-0.42],[east-0.56,kerb-1.58],[east,kerb-3.15],[east,rampEnd],
  ]
  b.slab(paving,top,courtRoadY,0)
  b.slab(paving,bottom,road,walkY)
  slope(b,paving,west(rear),east,0,walkY,west(rampEnd))
  curb(b,top,0)
  curb(b,bottom,walkY)
  descent(b,west(rear),west(rampEnd))
  descent(b,east)

  // 深色排水篦沿斜边连续，南端止于题石前的圆角。
  if(b.pixel){
    for(const [a,c] of [[1.65,rear],[rear,rampEnd],[rampEnd,kerb-3.7]]){
      b.panel('shadow',west(a)-0.41,a,west(c)-0.41,c,southLevel(a)-0.133,
        southLevel(a)-0.097,0.48,southLevel(c)-southLevel(a))
    }
  }
}

// 南侧两块绿地各自收边，中央通车口对着馆后路。转角与铺砖都留在人行道内。
function island(b:ModelBuilder,left:number,right:number){
  const brick=b.pixel?'squarePavers':'paving'
  const apron:P[]=[
    [left,rampEnd],[left+0.1,rear+3.1],[left+0.66,rear+1.45],[left+1.72,rear+0.45],
    [left+3.6,rear],[right-3.6,rear],[right-1.72,rear+0.45],[right-0.66,rear+1.45],
    [right-0.1,rear+3.1],[right,rampEnd],
  ]
  const angle=(z:number)=>(z-rear)/(rampEnd-rear)
  const xyz=([x,z]:P,h=0)=>new Vector3(x,southLevel(z)+h,z)
  // 梯形条带按相同里程配对，圆角处不留尖缝。
  const leftSide=apron.slice(0,5), rightSide=apron.slice(5).reverse()
  for(let i=1;i<leftSide.length;i++){
    b.face(brick,xyz(leftSide[i]),xyz(leftSide[i-1]),xyz(rightSide[i-1]),xyz(rightSide[i]))
  }
  for(let i=1;i<apron.length;i++){
    const prev=apron[i-1], next=apron[i]
    const fall=walkY*(angle(next[1])-angle(prev[1]))
    b.panel(b.pixel?'brass':'stone',...prev,...next,southLevel(prev[1])-0.16,southLevel(prev[1])+lip,0.24,fall)
  }
  const rim:P[]=[[left,rampEnd],[left,kerb-3.85],[left+0.36,kerb-2.13],[left+1.61,kerb-0.61],
    [left+3.52,kerb],[right-3.52,kerb],[right-1.61,kerb-0.61],[right-0.36,kerb-2.13],
    [right,kerb-3.85],[right,rampEnd]]
  b.slab(brick,rim,road,walkY)
  curb(b,rim,walkY)
  b.slab('grass',[[left+2.54,rampEnd],[left+2.54,kerb-6],[left+4.46,kerb-4],
    [right-4.46,kerb-4],[right-2.54,kerb-6],[right-2.54,rampEnd]],walkY,walkY+0.061)
}

export function southGround(b:ModelBuilder){
  // 西北角从原来的横路接入学院楼一侧。横路以北仍归长道地块。
  b.slab('road',[[collegeSide(entry),entry],[west(entry),entry],westCorner,
    [east,0],[east,rear],[collegeSide(rear),rear]],groundBed,courtRoadY)
  const foot=collegeSide(farKerb)
  b.slab('road',[[collegeSide(rampEnd),rampEnd],[joinX,rampEnd],[joinX,eastSite.south],
    [foot,eastSite.south],[foot,farKerb]],groundBed,road)
  slope(b,'road',collegeSide(rear),41,courtRoadY,road,collegeSide(rampEnd))
  b.face('road',new Vector3(collegeSide(rear),groundBed,rear),new Vector3(collegeSide(rampEnd),groundBed,rampEnd),
    new Vector3(collegeSide(rampEnd),road,rampEnd),new Vector3(collegeSide(rear),courtRoadY,rear))
  pavedSquare(b)
  for(const [left,right] of gardens)island(b,left,right)

  // 大道对面保留一排行道树，球场留待后续。
  b.slab(b.pixel?'bankBrick':'paving',[[foot,farKerb],[joinX,farKerb],[joinX,eastSite.south],
    [foot,eastSite.south]],road,walkY)
  b.slab('grass',[[foot,farKerb+4],[joinX,farKerb+4],[joinX,eastSite.south],
    [foot,eastSite.south]],walkY,walkY+0.035)
  curb(b,[[foot,farKerb],[joinX,farKerb]],walkY)
}
