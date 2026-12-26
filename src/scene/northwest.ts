import { ironFence } from './cityStreet'
import { cedar, groveTree, tree, uprightTree } from './grove'
import { guestHouse } from './guestHouse'
import { bamboo } from './lakeRoad'
import { walkY, westCornerPost, westFenceEnd, westGateX, yardY, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'
import { northParking, northwestLights, parkingPoint as at } from './northParking'
import { parkedCar } from './northStreet'
import type { Finish } from './pixelTiles'
import { serviceCourt } from './serviceCourt'

const turf=walkY+0.055
const verge:P[]=[[-262,-337],[-250,-336],[-226,-339],[-206,-344],[-187,-350],
  [-163,-360],[-148,-368],[-143,-373],[-143,-384],[-146,-388]]
// 19–26。从西侧直路向东回到停车场，内外路缘共用南弯的折点。
const outer:P[]=[[-228,-314],[-227.9,-328.4],[-226.8,-330.3],[-224.6,-331.1],[-203.8,-336.3],
  [-184.2,-342.5],[-159.6,-352.7],[-144,-361],[-139,-364],at(15,-15.6)]
const triangle:P[]=[[-236.9,-312],[-235,-312],[-230,-303],[-218,-282],[-208,-269.8],
  [-209.3,-268.7],[-236.9,-268.7]]

function border(b:ModelBuilder,points:P[],yellow=true) {
  const f=b.pixel && yellow?'brass':'stone'
  points.slice(1).forEach(([x,z],i)=>b.panel(f,...points[i],x,z,yardY,walkY+0.087,0.23))
}

function paths(b:ModelBuilder,pts:P[],width:number,base=turf) {
  const brick=b.pixel?'squarePavers':'stone'
  pts.slice(1).forEach(([x,z],i)=>{
    b.panel(brick,...pts[i],x,z,base-0.023,base+0.024,width)
    if(i>0)b.cylinder(brick,pts[i][0],base+0.002,pts[i][1],width/2,width/2,0.036,10)
  })
}

function site(b:ModelBuilder,rim:P[]){
  const [cx,cz]=westCornerPost
  b.slab(b.pixel?'concrete':'road',[...rim.slice(1,-1),[-108,cz],[-108,-395],
    at(1,15.6),at(59,15.6),[-89,-315],[-97,-308]],walkY-0.15,yardY)
  // 西北角铁栏外到地台边缘。北侧红砖柱及铁门与北门沿街围栏一次生成。
  b.slab('grass',[rim.at(-2)!,westCornerPost,westFenceEnd,rim.at(-3)!],yardY,walkY)
  ironFence(b,westCornerPost,westFenceEnd,true)
  const northBeds:P[][]=[
    [[cx,cz],[westGateX-3.4,cz],[westGateX-3.4,-396.6],[-247,-395.5],[-270,-395.5],
      [-272.2,-393],[-272.9,-332],[-273.8,-307],[-273.8,-269],westFenceEnd],
    [[westGateX+3.4,cz],[-108,cz],[-108,-395],[-237.5,-395.5],[westGateX+3.4,-396.4]],
  ]
  for(const bed of northBeds){
    b.slab('grass',bed,yardY,turf)
    border(b,bed.slice(1))
  }
  // 招待所入口与西侧机组、出入口留出连续硬地，草地只贴南墙与东山墙。
  const rear:P[]=[...verge,[-234,-388],[-234,-384],[-177,-384],[-177,-367],[-234,-367],
    [-234,-352],[-260,-352],[-260,-350],[-263,-349],[-263,-339]]
  b.slab('grass',rear,yardY,turf)
  border(b,[...rear.slice(-2),...verge,[-234,-388]])
  for(const z of [-377.7,-368.8,-360.8]){
    b.box('stone',-261.95,walkY-0.07,z,2.25,0.14,4.9)
    b.box('grass',-261.95,walkY+0.028,z,1.9,0.056,4.6)
    border(b,[[-263.05,z-2.45],[-263.05,z+2.45]])
  }
  paths(b,[[-233.96,-386.1],[-180,-386.1],[-168,-385.4],[-147,-385.4]],1.26)
  paths(b,[[-261.8,-340.1],[-250,-339.3],[-228,-341.9],[-207,-347.1],[-188,-353.2],
    [-164,-363.2],[-150,-370.9],[-146,-375],[-146,-387.6]],1.72)
  paths(b,[[-233.9,-354.9],[-227,-350.1],[-216,-344.8]],1.63)
  paths(b,[[-247,-352],[-247,-345],[-243.8,-340.1]],1.54)
  paths(b,[[-200,-366.95],[-197,-356.2],[-196,-350.56]],1.58)
  b.slab('stone',[[-238,-356.1],[-234,-356.1],[-234,-352],[-238,-352]],yardY,walkY)

  // 两栋楼之间的路，向南从三角草地两侧分别绕入内院和教学楼外路。
  const courtEdge:P[]=[...outer,at(63,-15.6),[-113,-314],...rim.slice(2,7)]
  b.slab(b.pixel?'squarePavers':'stone',courtEdge,yardY,walkY)
  const inner:P[]=[[-225.4,-317.6],[-225.2,-327.1],[-224,-328.36],[-203,-333.65],[-183,-339.9],
    [-158.2,-350.2],[-142,-358.9],at(17.2,-18.4),at(60,-18.4),...rim.slice(2,7)]
  b.slab('grass',inner,walkY,turf)
  border(b,[...outer,at(63,-15.6),[-113,-314]],false)
  // 北墙前的树岛在到达东侧斜路前收住，为南北通行留出缺口。
  const island:P[]=[[-259,-327],[-258,-328.4],[-249,-328.1],[-238,-329.4],[-237,-328.2],
    [-237,-326.4],[-238,-325.4],[-257.8,-325.4]]
  b.slab('grass',island,yardY,turf)
  border(b,[...island,island[0]],false)
  b.slab('grass',triangle,yardY,turf)
  border(b,triangle,false)
  // 教学楼一侧先收在路缘，不穿过空白地块。
  border(b,rim.slice(7,10),false)
  for(const [x,z] of [[-267,-339],[-225,-336],[-152,-362],[-262,-314],[-256,-266],[-217.1,-286]]){
    b.box('metal',x,yardY+0.008,z,0.56,0.016,0.84)
    for(let i=-2;i<=2;i++)b.box('shadow',x+0.092*i,yardY+0.021,z,0.054,0.014,0.71)
  }
}

function landscaping(b:ModelBuilder) {
  // 007–017。两排落叶树框住北路，门前和侧门出入口不种树。
  for(let x=-275;x< -113;x+=7.1){
    if(Math.abs(x-westGateX)<6)continue
    uprightTree(b,x,turf,-397.15,1.04+0.10*Math.cos(x))
  }
  for(let x=-230;x< -145;x+=7.2)uprightTree(b,x,turf,-387.39,1.08+0.09*Math.sin(x))
  for(const z of [-377.7,-368.8,-360.8])groveTree(b,-262,walkY+0.056,z,1.11)
  for(let i=0;i<10;i++){
    const z=-390+i*7.6
    tree(b,-275.7+i*0.158,turf,z,0.91+0.12*Math.sin(z),true)
  }
  // 门口一簇竹子，东端山墙外两簇。留出门廊下车区。
  b.box('stone',-254.6,walkY-0.06,-385.94,2.35,0.15,3.66)
  bamboo(b,-254.6,-385.94,1.1,walkY+0.015)
  for(const z of [-374,-377.5])bamboo(b,-174.5,z,1.18,turf)
  // 南园。大树沿道路走向排列，内侧小路之间是球形灌木和松柏。
  const northRow:P[]=[[-260,-338.57],[-252,-337.82],[-243,-338.48],[-235,-339.39],
    [-227,-340.35],[-219,-342.36],[-211,-344.38],[-203,-346.51],[-195,-348.9],
    [-187,-351.62],[-179,-355.04],[-171,-358.29],[-163,-361.69],[-155,-365.91],
    [-148,-369.88],[-144.55,-376.8]]
  for(const [x,z] of northRow)groveTree(b,x,turf,z,1.1+0.11*Math.cos(x))
  for(const [x,z] of [[-221,-329.1],[-212,-331.4],[-202,-334],
    [-192,-337],[-182,-340.5],[-172,-344.9],[-162,-349],[-153,-353],[-144,-357.8]]){
    b.box('grass',x,walkY+0.029,z,1.57,0.058,1.5)
    uprightTree(b,x,walkY+0.058,z,1.02+0.11*Math.sin(x))
  }
  for(const [x,z] of [[-257,-346],[-239,-346],[-226,-361],[-217,-357],[-202,-361],[-191,-360],
    [-182,-363],[-168,-371],[-156,-378],[-152,-375],[-159,-382],[-168,-381],[-222,-353],[-209,-356]]){
    if(x%3===0)cedar(b,x,turf,z,1.08)
    else if(x%2===0)groveTree(b,x,turf,z,1.1)
    else tree(b,x,turf,z,1.06,true)
  }
  for(const [x,z] of [[-261,-343],[-253,-344],[-251,-348],[-244,-347],[-237,-349],
    [-234,-346],[-229,-345],[-225,-346],[-220,-349],[-210,-350],[-208,-353],[-212,-363],
    [-205,-352],[-191,-355],[-186,-361],[-173,-365],[-162,-367],[-165,-376],[-152,-382]]){
    const r=1.51+0.29*Math.sin(x)
    b.cylinder('bark',x,turf+0.74,z,0.09,0.15,1.48,6)
    b.crown('foliage',x,turf+1.6,z,r,1.26,r,x)
    b.crown('leaf',x+0.16,turf+2.04,z,r*0.86,1.01,r*0.86,z)
  }
  for(const [x,z] of [[-223.45,-323.2],[-218,-325],[-210,-328],[-201,-331],[-192,-334],
    [-184,-337.2],[-176,-340],[-167,-343.1],[-158,-346.4],[-150,-349.8],[-141,-353.5],[-134,-355]]){
    tree(b,x,turf,z,0.98,true)
  }
  for(const x of [-256,-249,-242])groveTree(b,x,turf,-326.83,0.91)
  for(let i=0;i<6;i++){
    const [x,z]=at(18.8+i*7.53,-17.05)
    b.box('grass',x,walkY+0.027,z,1.47,0.054,1.5,0.37)
    uprightTree(b,x,walkY+0.054,z,1.01+0.09*Math.sin(z))
  }
  // 105143–105205。矮篱在南面收边，东墙外稀植细干树，保留面向教学区的视线。
  for(let i=0;i<7;i++)uprightTree(b,-233.5+0.22*Math.cos(i),turf,-306.5+5.8*i,0.76,true)
  for(const [x,z] of [[-229,-291],[-225,-285],[-222,-279],[-217,-273]])tree(b,x,turf,z,0.55,true)
  for(const x of [-231,-225,-219,-213]){
    b.box('foliage',x,turf+0.39,-270.1,6,0.78,0.87)
    for(let j=0;j<5;j++)b.crown('leaf',x-2.4+j*1.2,turf+0.79,-270,0.87,0.28,0.58,j)
  }
}

function facilities(b:ModelBuilder){
  const tones:Finish[]=['metal','trim','sign','darkGlass','roof','grille','trim','shadow']
  for(const [i,x] of [-252,-249,-139,-136,-130,-127,-124,-118,-115,-112].entries()){
    const z=i<2?-387.92:-392.5
    parkedCar(b,x,z,b.pixel?tones[i%tones.length]:'roof',yardY,i<2?Math.PI:0)
  }
  parkedCar(b,-251.2,-307.5,'roof',yardY,0.27)
  parkedCar(b,-250.85,-281.5,'trim',yardY,-Math.PI/2)
  for(let i=0;i<=10;i++)b.box('trim',-140.5+3*i,yardY+0.009,-392.5,0.11,0.018,4.95)
  // 南墙外的路口在两段绿篱间留空。车棚柱脚和冲洗位前都留出倒车空间。
  for(const [x,width] of [[-267.6,11.8],[-238.4,32],[-212.3,15]]){
    b.box('stone',x,walkY-0.065,-261.89,width,0.15,1.71)
    b.box('grass',x,walkY+0.026,-261.89,width-0.28,0.12,1.48)
    b.box('foliage',x,turf+0.53,-261.89,width-0.38,0.96,1.23)
    for(let j=1;j<width-0.5;j+=1.36)b.crown('leaf',x-width/2+j,turf+1.02,-261.89,0.94,0.27,0.76,j)
  }
  for(const [x,z] of northwestLights){
    b.cylinder('metal',x,walkY+3.22,z,0.07,0.13,6.75,8)
    b.box('metal',x,walkY+6.64,z,0.94,0.17,0.63)
    b.box(b.pixel?'lamp':'trim',x,walkY+6.49,z,0.8,0.14,0.52)
  }
}

export function northwest(b:ModelBuilder,rim:P[]) {
  site(b,rim)
  northParking(b)
  guestHouse(b)
  serviceCourt(b)
  landscaping(b)
  facilities(b)
}
