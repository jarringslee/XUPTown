import { cedar, groveTree, tree, uprightTree } from './grove'
import { groundBed, walkY, westBoundary, yardY, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'
import { inset } from './northCampus'
import { bikeRow } from './northStreet'
import type { Finish } from './pixelTiles'
import { teachingA } from './teachingA'
import { teachingB } from './teachingB'
import { teachingCourt } from './teachingCourt'
import {
  collegeWalk, teachingAPath, teachingAStair, teachingBPath, teachingEastAnnex, teachingLights,
} from './teachingLayout'
import { teachingPassages } from './teachingPassages'

const [nw,a,se]=teachingAPath
const [west,mid,south]=teachingBPath
const turf=walkY+0.048
const side=(distance:number,offset:number):P=>[westBoundary(distance)-offset,-distance]
// 学院楼未建。先留西侧通道和两侧林带，最南一排折点与地台共用。
const collegeEnd=collegeWalk[collegeWalk.length-1][1]
const eastEdge:P[]=[side(163,36),[-111,-171],[-140,-180],[-149,-169],[-153,-144],[-155,collegeEnd]]
const westEdge:P[]=[[-176,collegeEnd],[-181,-164],[-195,-220],[-215,-245],[-221,-261]]
export const teachingEdge:P[]=[side(163,0),...eastEdge,...westEdge]

function kerb(b:ModelBuilder,points:P[],h=0.068){
  points.slice(1).forEach((p,i)=>b.panel('stone',...points[i],...p,yardY,walkY+h,0.21))
}
function lawn(b:ModelBuilder,points:P[],rim=true){
  b.slab('grass',points,yardY,turf)
  if(rim)kerb(b,[...points,points[0]])
}
function walk(b:ModelBuilder,points:P[],width:number,y=walkY,finish:Finish='squarePavers'){
  const left=inset(points,width/2,false),right=inset(points,-width/2,false)
  b.slab(b.pixel?finish:'paving',[...left,...right.reverse()],yardY-0.01,y)
}
function hedge(b:ModelBuilder,p:P,q:P,h=0.68){
  b.panel('foliage',...p,...q,turf,turf+h,0.78)
  const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/1.04)
  for(let i=0;i<n;i++){
    const t=(i+0.5)/n
    b.crown('leaf',p[0]+(q[0]-p[0])*t,turf+h,p[1]+(q[1]-p[1])*t,0.67,0.21,0.63,i)
  }
}
function bench(b:ModelBuilder,[x,z]:P,yaw:number,base=walkY){
  for(const s of [-1,1])b.box('stone',x+s*0.87*Math.cos(yaw),base+0.22,z-s*0.87*Math.sin(yaw),0.28,0.44,0.63,yaw)
  for(const v of [-0.21,0,0.21])b.box(b.pixel?'officeBrick':'deck',x+v*Math.sin(yaw),base+0.49,
    z+v*Math.cos(yaw),2.27,0.11,0.187,yaw)
}

// A01–16、71–77。停车场出口正对大台阶。广场两侧保留斜路和非机动车停放带。
function forecourt(b:ModelBuilder){
  const plaza=[a.point(0,-10),a.point(0,-21),a.point(9,-29),a.point(50,-29),
    a.point(61,-20),a.point(61,-10)]
  b.slab(b.pixel?'metroStone':'paving',plaza,yardY,yardY+0.037)
  for(const u of [7,45])bikeRow(b,...a.point(u,-12.7),yardY+0.037,12,-1,a.yaw)
  for(const u of [10,46])bikeRow(b,...a.point(u,-16),yardY+0.037,9,1,a.yaw)
  for(const u of [22,33])bikeRow(b,...a.point(u,-11.3),yardY,7,-1,a.yaw)
  lawn(b,[[-132,-347],[-119.6,-315.7],[-122.5,-312.6],[-127.4,-310.7],
    [-140.3,-340.5],[-139.5,-344.1]])
  walk(b,[[-142,-344],[-129,-313],[-126,-308]],3.3)
  // 台阶侧边的人行道沿环路内侧收至原来的路缘。
  walk(b,[[-90,-300],[-67,-289.3],[-43.2,-278.1]],3.15,walkY,'bankBrick')
  for(let i=0;i<5;i++)groveTree(b,-136+i*2.98,turf,-341+i*6.66,1.11)
  for(let i=0;i<4;i++){
    const p=nw.point(5+i*7.2,-12.4)
    const [x,z]=p
    b.box('grass',x,walkY-0.06,z,1.73,0.18,1.68,nw.yaw)
    uprightTree(b,x,walkY+0.03,z,1.06)
  }
  // 环岛人行道西沿。保留端景石和楼前砖路，东山墙外至树池广场北侧为整片绿地。
  lawn(b,[[-89,-296],[-47,-277],[-46,-266],[-47,-255],[-82,-271],[-94,-278],[-95,-285]])
  const e=se.point
  lawn(b,[[-93,-274],[-47,-251],[-46,-243],[-42,-240],[-35,-231],[-28,-225],[-48,-224],
    e(59,-5.7),e(59,21.35),e(46,21.35),e(46,4.84),e(42.23,4.84),e(42.23,-10.2),
    e(41,-14.52),[-95,-257]])
  walk(b,[[-96,-276],[-82,-269],[-45,-252]],2.9)
  for(const [x,z] of [[-84,-289],[-74,-284],[-65,-280],[-56,-276],[-49,-269],[-50,-259],
    [-52,-249],[-43,-232],[-86,-265],[-65,-250],[-79,-276],[-88,-282]]){
    groveTree(b,x,turf,z,1.07+0.12*Math.sin(x))
  }
  for(const [x,z] of [[-73,-274],[-61,-271],[-58,-265],[-70,-255],[-48,-229]])cedar(b,x,turf,z,1.18)
  for(const [x,z] of [[-87,-286],[-52,-264],[-55,-242],[-78,-258],[-40,-232],[-91,-281]])tree(b,x,turf,z,1,true)
  b.cylinder('stone',-54,turf+0.21,-260,1.52,1.8,0.42,7)
  b.crown('stone',-54,turf+1.23,-260,1.38,1.58,0.76,1)
  bench(b,[-59,-284.54],-0.44,walkY)
}

// 西北端沿两楼之间的绿带接招待所。
function approaches(b:ModelBuilder){
  const n=nw.point
  walk(b,[a.point(3.5,21),n(33.7,20.8),n(-10,20.8)],3.7)
  walk(b,[n(-10,20.8),n(-22.5,20.8)],3.7,walkY+0.12)
  lawn(b,[n(0,10.3),n(34,10.3),a.point(3.4,11),a.point(3.4,18.9),n(33,18.8),n(0,18.8)],false)
  lawn(b,[n(16.8,23),n(33,23),a.point(3.4,23),a.point(3.4,29),n(16.8,27.8)],false)
  walk(b,[n(14.2,22.62),n(14.2,27.9)],4.8)
  for(const i of [3,10.7,18.4,26.1,32]){
    const [x,z]=n(i,14.9)
    uprightTree(b,x,turf,z,1.18)
  }
  for(const i of [18.5,23,28,33]){
    const [x,z]=n(i,25.3)
    tree(b,x,turf,z,0.46,true)
  }
  walk(b,[[-216,-293],west.point(5,12.2)],4.24,walkY+0.019)
  walk(b,[[-218,-297],west.point(-4,8),n(8,21)],5.18,walkY+0.013)
  bikeRow(b,...west.point(-4.9,-4.1),walkY+0.013,12,1,west.yaw+Math.PI/2)
  bikeRow(b,...n(1,24.3),yardY,6,-1,nw.yaw)
  lawn(b,[[-226,-314],[-223,-317],[-202,-321.9],[-188.2,-327],[-183.8,-316],
    [-185.5,-313],[-203,-301],[-218,-299]])
  lawn(b,[[-217.8,-297.2],[-206,-295],[-205,-293.4],[-214.4,-291]])
  lawn(b,[[-212,-289],west.point(9,10.4),west.point(42,10.4),mid.point(0,12.5),[-193.6,-261]])
  for(const [x,z] of [[-217,-310],[-208,-313],[-200,-315],[-193,-320],[-186,-317],[-194,-310],
    [-204,-305],[-214,-303],[-202,-282],[-199,-274],[-194,-266]])groveTree(b,x,turf,z,1.12)
  for(const [x,z] of [[-221,-313],[-202,-318],[-189,-314],[-207,-286]])cedar(b,x,turf,z,1.13)
}

// A24–38、B22–27。东连廊的路向南错一步，分成两条横道。正对 A 侧门的窄路穿过树岛。
function eastWalks(b:ModelBuilder){
  const e=se.point,f=south.point
  const {axis,foot}=teachingAStair
  const annex=teachingEastAnnex
  const end=se.length
  walk(b,[a.point(58.5,21),e(4.6,20.6),e(25.65,20.6),e(25.65,23.6),e(63.34,23.6)],3.74)
  walk(b,[e(axis,foot-0.03),e(axis,31.3)],3.96,walkY+0.013)
  walk(b,[e(25.65,31.3),e(63.72,31.3)],3.98,walkY+0.02)
  // 北门前留整块铺地。外挑露台下是窄绿带，车停在通往楼后的小路东侧。
  b.slab(b.pixel?'squarePavers':'paving',[
    e(23.8,22.3),e(31.83,22.3),e(31.83,29.54),f(annex.end,annex.north-3.7),
    f(annex.end,annex.north),f(annex.start,annex.north),f(annex.start,-10),e(23.8,25.9),
  ],yardY,walkY+0.008)
  walk(b,[f(annex.door,annex.north-6),f(annex.door,annex.north)],4.3,walkY+0.015)
  walk(b,[f(61,-5),f(61,20.4)],5.5,walkY+0.029)
  bikeRow(b,...f(62.4,1),walkY+0.029,11,-1,south.yaw-Math.PI/2)

  lawn(b,[a.point(58.7,10.25),e(3,10.2),e(end-0.27,10.2),e(end-0.27,21.38),
    e(27.75,21.38),e(27.75,18.5),e(4.3,18.5),a.point(58.7,19)],false)
  lawn(b,[a.point(58.7,23),e(4.7,22.7),e(23.52,22.7),e(23.52,25.8),e(4,25.8),a.point(58.7,30)],false)
  for(const d of [17.92,23.2])hedge(b,e(4.8,d),e(22.9,d))
  hedge(b,e(41.1,13.6),e(41.1,20.8))
  bench(b,e(13,22),se.yaw)
  for(const [l,r] of [[32,41.65],[46.1,58.9]]){
    lawn(b,[e(l,25.72),e(r,25.72),e(r,29.11),e(l,29.11)])
    for(const d of [26.12,28.7])hedge(b,e(l+0.6,d),e(r-0.6,d),0.4)
    bench(b,e(l-0.44,27.4),se.yaw+Math.PI/2)
    bench(b,e(r+0.44,27.4),se.yaw+Math.PI/2)
  }
  // A30 中门前是单株落叶乔木，树冠让开北向门洞和玻璃砖窗。
  const [tx,tz]=e(40,27.4)
  uprightTree(b,tx,turf,tz,0.78,true)
  bench(b,f(57,-3.1),south.yaw)
  lawn(b,[e(41.4,33.53),e(59.7,33.53),e(59.7,53.54),e(41.4,53.54)])
  hedge(b,e(42.2,34.17),e(58.8,34.17),0.48)
  for(const [u,d,k] of [[7,15,1],[16,14.2,0.96],[24,14,0.88],[32,16.7,1.05],[38,14.7,0.92],
    [7,24.35,0.45],[16,24.35,0.47],[49.5,27.4,0.85],
    [55.7,27.4,0.84],[51,12,1.1],[56,16.9,0.97],[49,4,0.99],[48,-5.5,1.04],[45,-11,1.03]]){
    const [x,z]=e(u,d)
    tree(b,x,turf,z,k,true)
  }
  for(const [u,d] of [[44.6,38.2],[51.3,36.5],[56,45.8],[48.7,49.3],[55,8.4],[53.2,-8]]){
    const [x,z]=e(u,d)
    cedar(b,x,turf,z,1.16)
  }
  for(const [u,d] of [[44.5,45.7],[50.8,43.4],[56.3,38.4],[55.6,50.6],[32.3,46.1],[34.4,51.2]]){
    const [x,z]=e(u,d)
    groveTree(b,x,turf,z,1.04)
  }
  // A25 的红色定点牌在两排树池旁，避开人行道。
  const [x,z]=e(57.6,19.5)
  const red=b.pixel?'cafeRed':'sign'
  b.box(red,x,turf+0.14,z,1.6,0.28,0.6,se.yaw)
  for(const s of [-1,1]){
    const [u,v]=e(57.6+s*0.39,19.5)
    b.crown(red,u,turf+1.05,v,0.59,0.59,0.33,1)
    b.panel(red,x,z,u,v,turf+0.22,turf+0.75,0.38,0.57)
  }
}

// B14–24。贴楼的后路向东通往树阵。雪松旁只有一条向南的岔道，止于未来学院楼西侧。
function collegeApproach(b:ModelBuilder){
  const width=3.9
  const left=inset(collegeWalk,width/2,false),right=inset(collegeWalk,-width/2,false)
  const west:P[]=[[-200.1,-261],[-196.5,-252.7],mid.point(-2.9,20.4),mid.point(39,20),
    [-163.4,-214.1],...left]
  const east:P[]=[...right.toReversed(),[-156.6,-206.8],south.point(0,23.7),
    south.point(54,23.7),[-83,-172],[-78,-164]]
  lawn(b,[...westEdge,...west],false)
  lawn(b,[...eastEdge,...east],false)
  kerb(b,west)
  kerb(b,east)
  b.slab(b.pixel?'concrete':'road',[...left,...right.toReversed()],yardY-0.01,yardY+0.027)
  // 原外弧并入树林。高树间留出低矮灌木和视线，路口的指路牌仍朝向来路。
  for(const [x,z] of [[-194,-240],[-187,-228],[-180,-221],[-170,-211],[-188,-216],
    [-176,-200],[-169,-191],[-183,-187],[-171,-178],[-158,-170],[-173,-159],
    [-158,-153],[-171,-144],[-160,-134],[-172,-130],[-160,-118]]){
    groveTree(b,x,turf,z,1.07+0.09*Math.cos(z))
  }
  for(const [x,z] of [[-192,-233],[-182,-224],[-174,-213],[-168,-203],[-180,-191],
    [-154,-187],[-176,-172],[-170,-166],[-155,-161],[-174,-151],[-158,-144],
    [-172,-136],[-160,-127],[-171,-119]])cedar(b,x,turf,z,1.04)
  for(const [x,z] of [[-156,-196],[-167,-184],[-176,-183],[-156,-177],[-169,-154],
    [-170,-150],[-161,-139],[-169,-124]])tree(b,x,turf,z,0.86,true)
}

function backStreet(b:ModelBuilder){
  collegeApproach(b)
  lawn(b,[mid.point(0,12.5),mid.point(49,12.5),
    south.point(6,12.6),south.point(6,10),mid.point(50,9),mid.point(-1,9)],false)
  kerb(b,[mid.point(0,12.5),mid.point(49,12.5)])
  // 从玻璃门到后路的短支路仍保留。
  const f=south.point
  const annex=teachingEastAnnex
  lawn(b,[f(7,10.3),f(38.6,10.3),f(38.6,13.2),f(45.3,13.2),f(45.3,10.3),
    f(annex.start+0.15,10.3),f(annex.start+0.15,annex.south+0.16),f(annex.end,annex.south+0.16),
    f(annex.end,annex.north),f(58.14,annex.north),f(58.14,18),f(7,18)])
  walk(b,[f(42,12.3),f(42,18.1)],4.95,walkY+0.09)
  for(const [x,z] of [[-186.6,-237.7],[-179,-229],[-169,-218],[-205,-252],[-200,-240],[-192,-226],
    [-183,-216],[-175,-209],[-165,-199],[-149,-195],[-138,-190],[-127,-184],[-115,-179],[-103,-175]]){
    if(x%2===0)groveTree(b,x,turf,z,1.14)
    else tree(b,x,turf,z,1.06,true)
  }
  cedar(b,-189.5,turf,-243.25,1.24)
  for(const [x,z,k] of [[-209,-255,1.21],[-201,-245,1.02],[-186,-218,0.89],[-171,-204,0.92],
    [-151,-188,1.12],[-143,-192,0.84],[-132,-186,0.92],[-97,-171.8,1.13],[-87,-170,0.94]]){
    cedar(b,x,turf,z,k)
  }
  for(const [x,z] of [[-192,-247.3],[-191,-244],[-189,-241.4],[-179,-226],[-175,-221.2]]){
    b.crown('leaf',x,turf+0.62,z,0.94,0.81,0.86,x)
  }
  b.box('stone',-191.5,turf+0.67,-246.2,0.16,1.34,0.16)
  b.box('metal',-191.5,turf+1.23,-246.2,1.39,0.62,0.1,-0.51)
  b.box('trim',-191.5,turf+1.26,-246.2,1.17,0.12,0.118,-0.51)
  for(const u of [8,14.7,28.6,35.6,46.3]){
    const [x,z]=f(u,15.3)
    uprightTree(b,x,turf,z,1.1)
  }
  bench(b,f(33,17.25),south.yaw,turf)
  // B19、20。墨绿箱体外的黑色透空护栏。
  const [x,z]=f(21.6,14.26)
  b.box('stone',x,turf+0.1,z,6.4,0.2,4.83,south.yaw)
  b.box(b.pixel?'enamel':'metal',x,turf+1.58,z,4.4,2.8,2.85,south.yaw)
  b.box('metal',x,turf+3.04,z,4.75,0.17,3.22,south.yaw)
  for(const dir of [-1,1]){
    const panel=(u:number,v:number,l:number,d:number)=>{
      const [p,q]=f(u,v)
      for(const h of [0.4,1.76])b.box('shadow',p,turf+h,q,l,0.085,d,south.yaw)
      const count=Math.round(Math.max(l,d)/0.32)
      for(let i=0;i<count;i++){
        const k=(i+0.5)/count-0.5
        const [r,s]=f(u+l*k,v+d*k)
        b.box('shadow',r,turf+1.02,s,0.066,1.72,0.066,south.yaw)
      }
    }
    panel(21.6,14.26+dir*2.32,6.3,0.065)
    panel(21.6+dir*3.15,14.26,0.065,4.64)
    const [u,v]=f(21.6+dir,15.705)
    b.box('louver',u,turf+2.19,v,1.44,0.54,0.08,south.yaw)
  }
}

// 环岛南面沿长道斜边延伸约六十米。方形树池错开通路，朝教学楼一侧留出宽路。
function treeSquare(b:ModelBuilder){
  const angle=-Math.atan(westBoundary(1)-westBoundary(0))
  const edge=[side(220,9.8),side(220,31),side(170,31),side(170,9.8)]
  b.slab(b.pixel?'metroStone':'paving',edge,yardY,walkY)
  kerb(b,edge.slice(0,2))
  kerb(b,edge.slice(2))
  for(const d of [175,181.7,188.4,195.1,201.8,208.5,215.2]){
    for(const shift of [13.4,20.4,27.4]){
      const [x,z]=side(d,shift)
      b.box('stone',x,walkY+0.16,z,3.98,0.32,3.97,angle)
      b.box('grass',x,walkY+0.319,z,3.47,0.042,3.47,angle)
      b.box('foliage',x,walkY+0.395,z,3.4,0.16,3.4,angle)
      tree(b,x,walkY+0.34,z,1.13+0.08*Math.sin(d+shift),true)
    }
  }
}

export function teachingSite(b:ModelBuilder,seam:P[]){
  b.slab(b.pixel?'concrete':'road',[...teachingEdge,...seam.toReversed()],groundBed,yardY)
  teachingA(b)
  teachingB(b)
  teachingPassages(b)
  teachingCourt(b)
  forecourt(b)
  approaches(b)
  eastWalks(b)
  backStreet(b)
  treeSquare(b)
  for(const [x,z] of teachingLights){
    b.cylinder('metal',x,yardY+2.56,z,0.072,0.123,5.12,7)
    b.cylinder('metal',x,yardY+0.39,z,0.17,0.26,0.78,7)
    b.cylinder(b.pixel?'lamp':'trim',x,yardY+5.28,z,0.37,0.24,0.44,8)
    b.cylinder('shadow',x,yardY+5.54,z,0.2,0.48,0.15,8)
  }
}
