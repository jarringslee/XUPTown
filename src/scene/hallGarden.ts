import { Vector3 } from 'three'
import { hallPlatformY } from './fanPlaza'
import { groveTree, tree } from './grove'
import { gardenWalkPoint as p, walkY, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'

const plazaY = walkY+0.09
const crest = walkY+1.08
const upperY = crest+0.09
const galleryStart: P = [137.6,-175.6]

function stones(b: ModelBuilder, [x,z]: P, [u,v]: P, width: number, y = walkY) {
  const dx = u-x, dz = v-z, length = Math.hypot(dx,dz)
  const count = Math.round(length/1.19)
  for (let i=0; i<count; i++) {
    const t = (i+0.5)/count
    b.box('stone',x+t*dx,y+0.04,z+t*dz,width,0.13,length/count-0.29,Math.atan2(dx,dz))
  }
}

// 11–13。门洞下方直接接地，沿圆弧砌出两面都能看到的拱边。
function moonGate(b: ModelBuilder) {
  const step = (hallPlatformY-plazaY)/6
  for (let i=1; i<6; i++) {
    const h = hallPlatformY-step*i-walkY
    b.box(b.pixel?'steps':'stone',120,walkY+h/2,-132-(i-0.5)*0.58,6.1,h,0.58)
  }
  b.box('paving',120,walkY+0.045,-135.65,6.1,0.09,1.5)
  const arc = (r: number) => {
    const a = Math.asin(1.36/r)
    return Array.from({length: 33},(_,i): P => {
      const t = (Math.PI+2*a)*i/32-a
      return [120+r*Math.cos(t), walkY+1.36+r*Math.sin(t)]
    })
  }
  b.extrude(b.pixel?'brickWalk':'stone',[
    [115.7,walkY],[115.7,walkY+3.64],[124.3,walkY+3.64],[124.3,walkY],...arc(1.85),
  ],-140.27,-139.73,'z')
  b.extrude(b.pixel?'metroStone':'trim',[...arc(1.85),...arc(1.67).reverse()],-140.32,-139.68,'z')

  // 缓弯收窄穿门，出门向西转到踏石前的小平台。
  const curve = Array.from({length:25},(_,i): P => {
    const t = Math.max(0,(i-8)/16)
    const shift = i<8 ? 0.5+0.5*Math.cos(i*Math.PI/8) : -7.5*t*t*(3-2*t)
    return [120+shift,-136-i*0.5]
  })
  const edge = (r: number) => curve.map(([x,z],i): P => {
    const [a,c] = curve[Math.max(0,i-1)], [u,v] = curve[Math.min(curve.length-1,i+1)]
    const k = r/Math.hypot(u-a,v-c)
    return [x+k*(v-c),z-k*(u-a)]
  })
  const path = (r: number) => [...edge(r),...edge(-r).reverse()]
  b.slab('stone',path(0.85),walkY,walkY+0.042)
  b.slab(b.pixel?'granite':'seam',path(0.73),walkY+0.042,walkY+0.065)
  b.box('paving',112.5,walkY+0.045,-149.4,4.2,0.09,3.7)
  stones(b,[114,-151.3],[117,-154.25],1.62)

  // 右侧竹丛只遮墙角，在通道中线两侧留出回望的视线。
  for (let i=0; i<25; i++) {
    const x = 123.3+i*0.32, z = -140.2+1.12*Math.cos(i*3.6)
    const h = 3.65+0.9*Math.sin(i*4.7)+0.54*Math.sin(i*0.38)
    b.box('foliage',x,walkY+h/2,z,0.074,h,0.074)
    b.crown(i%3?'leaf':'foliage',x,walkY+h,z,0.99,1.68,0.89,i)
    if (i%2) b.crown('foliage',x,walkY+1.66,z,1.09,1.62,0.96,i+1)
  }
}

// 16、28、30。三座低砖边树池与大活平台的环座分开，东侧留宽路通往草坡。
function lowerCourt(b: ModelBuilder) {
  b.slab('paving',[
    [108,-166.5],[108,-156.5],[110.6,-154.6],[117.9,-153.8],[121.3,-155.6],
    [122,-158.5],[122,-166.8],[119.6,-168.8],[111.2,-168.8],
  ],walkY,plazaY)
  const x = 112.6
  for (const z of [-157.2,-161.5,-165.8]) {
    b.box(b.pixel?'brickWalk':'stone',x,plazaY+0.115,z,3.28,0.23,3.28)
    b.box('grass',x,plazaY+0.238,z,2.9,0.045,2.9)
    const y = plazaY+0.26
    for (let i=0; i<3; i++) {
      const a = i*2*Math.PI/3+z
      const dx = Math.cos(a), dz = Math.sin(a)
      const h = 2.24+0.45*Math.cos(i+z)
      b.panel(b.pixel?'limewash':'bark',x+0.22*dx,z+0.22*dz,x+0.72*dx,z+0.72*dz,y,y+0.29,0.16,0.93)
      b.panel('bark',x+0.69*dx,z+0.69*dz,x+1.33*dx,z+1.33*dz,y+0.9,y+1.2,0.13,h-1)
      b.crown(i?'leaf':'foliage',x+1.22*dx,y+h+0.5,z+1.22*dz,1.36,1.29,1.37,z+i,true)
    }
  }
  // 靠门一棵的定向越野点，橙白对角标志挨着树杈。关植被后仍由短杆支撑。
  const z = -157.2, y = plazaY+1.46
  b.box('metal',x,plazaY+0.82,z,0.06,1.2,0.06)
  b.box(b.pixel?'letterWhite':'trim',x,y,z,0.51,0.51,0.08)
  b.extrude(b.pixel?'orangeTile':'sign',[[x-0.255,y-0.255],[x+0.255,y-0.255],[x+0.255,y+0.255]],
    z-0.052,z+0.052,'z')
}

// 20–24。两处入口各自贴合斜路。近广场是低墙和横石，近环道为带竖缝、浮雕的高墙。
function gardenWalls(b: ModelBuilder) {
  const gray = b.pixel?'metroStone':'stone'
  const angle = Math.atan2(p(0)[1]-p(1)[1],p(1)[0]-p(0)[0])
  b.panel(gray,...p(27.4,11),...p(44,11),walkY,walkY+1.33,0.52)
  b.panel('stone',...p(27.4,11),...p(44,11),walkY+1.33,walkY+1.45,0.59)
  stones(b,p(25,2.7),p(25,12),4.2)
  const first = p(25,13.4), turn = p(41,15)
  b.box('paving',first[0],walkY+0.045,first[1],3.8,0.09,3.1,angle)
  stones(b,p(26.9,13.6),p(39.1,14.8),1.51)
  b.box('paving',turn[0],walkY+0.045,turn[1],3.8,0.09,3.7,angle)
  stones(b,[turn[0]+2.06,turn[1]-0.45],[108,-161.5],1.5)
  stones(b,p(34,15.45),[110.4,-149.4],1.36)

  b.panel(b.pixel?'bankBrick':'paving',...p(63,2.62),...p(63,7.7),walkY,plazaY,4.2)
  b.panel('paving',...p(63,7.7),...p(63,11.4),walkY,plazaY,4.2)
  b.panel('paving',...p(65.1,8.92),...p(86.5,8.92),walkY,plazaY,3.65)
  b.panel(gray,...p(70.1,11),...p(86.5,11),walkY,walkY+3.15,0.51)
  b.panel(gray,...p(65.1,11),...p(70.1,11),walkY+2.32,walkY+3.15,0.51)
  for (let i=0; i<5; i++) {
    const [x,z] = p(65.33+i,11)
    b.box(gray,x,walkY+1.16,z,0.46,2.32,0.51,angle)
  }
  // 用金色折线概括云纹，沿 23 的题字轮廓保留两组红色笔画。
  const gold = b.pixel?'brass':'trim', red = b.pixel?'cafeRed':'sign'
  for (const [d,h,w] of [[76.5,2.29,2.1],[79.4,2.29,4.2],[82.9,1.63,2.5],[76.25,1.08,5.6]]) {
    b.panel(gold,...p(d,10.69),...p(d+w,10.69),walkY+h,walkY+h+0.16,0.18)
    b.panel(gold,...p(d+w*0.5,10.69),...p(d+w*0.5+0.51,10.69),walkY+h,walkY+h+0.16,0.18,-0.32)
    b.panel(gold,...p(d+w*0.5+0.51,10.69),...p(d+w+0.74,10.69),walkY+h-0.32,walkY+h-0.16,0.18)
  }
  const brush=(d:number,stroke:P[])=>{
    const point=(x:number,y:number)=>{
      const [u,v]=p(d-0.037*x,10.722)
      return new Vector3(u,walkY+2.64-0.037*y,v)
    }
    for(let i=1;i<stroke.length;i++){
      const [a,c]=stroke[i-1],[x,z]=stroke[i]
      const k=1.39/Math.hypot(x-a,z-c),u=(z-c)*k,v=(a-x)*k
      b.face(red,point(a+u,c+v),point(a-u,c-v),point(x-u,z-v),point(x+u,z+v))
    }
  }
  brush(74.8,[[5,11],[8,13],[16,6],[16,16],[18,8],[28,4],[29,5],[23,14],[1,39]])
  brush(74.8,[[18,21],[17,35],[20,24],[25,20],[25,34],[22,37]])
  brush(74.8,[[18,28],[23,26],[21,31],[19,32]])
  brush(72.38,[[1,22],[2,28],[4,22]])
  brush(72.38,[[8,20],[17,27],[23,28],[34,26],[21,20],[21,18],[32,13],[36,15],[33,17]])
  // 低矮木凳留在树列与墙前铺装之间。
  for(const d of [68.2,70]) b.panel('metal',...p(d,4.98),...p(d,5.55),walkY,walkY+0.47,0.09)
  b.panel('deck',...p(67.94,5.26),...p(70.26,5.26),walkY+0.47,walkY+0.56,0.66)
  for(const h of [0.74,0.92]) b.panel('deck',...p(67.94,5.54),...p(70.26,5.54),walkY+h,walkY+h+0.15,0.11)
  for(const d of [68.2,70]){
    const [x,z]=p(d,5.54)
    b.box('metal',x,walkY+0.74,z,0.07,0.61,0.07)
  }
}

// 17、25–32。每对点从坡脚连向坡顶。靠小广场的一段留两列落脚石，中缝退进形成浅沟。
function hillside(b: ModelBuilder) {
  const slope: [P,P][] = [
    [p(60,11.4),p(60,15.4)],[p(83,11.4),p(80,15.4)],
    [[136,-193],[134,-186]],[[145,-188],[140,-181]],[[150,-177],[149.5,-174]],
    // 坡顶在廊架转折和两座亭台下展宽，坡脚仍接原有广场、竹丛和林带。
    [[156,-152],[149.7,-152]],[[160,-140],[149.35,-146]],[[142,-134],[138,-144]],
    [[127,-141],[125.4,-146.2]],[[122,-152],[125.4,-152]],[[122,-163.4],[132,-163.4]],
    [[123.2,-164],[133.2,-164]],[[122,-164.6],[132,-164.6]],[[122,-169],[132,-169]],
    [[119,-169.75],[123,-172]],[[116,-170],[119,-170.5]],
  ]
  const foot = ([x,z]: P) => new Vector3(x,walkY,z)
  const top = ([x,z]: P) => new Vector3(x,crest,z)
  b.slab('grass',slope.map(pair=>pair[1]),walkY,crest)
  for (const [i,[a,c]] of slope.entries()) {
    const [d,e] = slope[(i+1)%slope.length]
    const ditch = i===10 || i===11
    b.face(ditch ? (b.pixel?'pebbles':'seam') : 'grass',foot(a),top(c),top(e),foot(d))
  }
  const stairs = b.pixel?'steps':'stone'
  for (let i=0; i<6; i++) {
    const offset = 11.4+i*4/6
    b.panel(stairs,...p(63,offset),...p(63,offset+4/6),walkY,plazaY+(i+1)*(crest-walkY)/6,3.64)
  }
  b.panel('paving',...p(63,15.4),...p(63,18.5),crest,upperY,4.2)
  stones(b,p(65.1,17),p(76,17.8),1.8,crest)
  b.panel('paving',...p(77.3,16.5),...p(77.3,19.1),crest,upperY,2.6)
  stones(b,p(77.3,19.1),galleryStart,1.85,crest)
  for (let i=0; i<8; i++) {
    const y = plazaY+(i+1)*(crest-walkY)/8
    for (const z of [-162,-166]) b.box(stairs,122.625+i*1.25,y-0.126,z,0.99,0.252,1.78)
  }
  b.box('paving',134,crest-0.025,-164,4,0.23,6.62)
  stones(b,[136,-164],[142.5,-167.4],1.58,crest)
  stones(b,[132.8,-160.69],[128.6,-151.7],1.47,crest)

  // 树脚直接在同一条坡线上取高，避免斜坡下悬空。
  for (const [i,t] of [[1,0.57],[2,0.38],[3,0.69],[4,0.43],[5,0.36],[6,0.37],[7,0.64],[8,0.44],[9,0.13],[13,0.75]]) {
    const [[x,z],[u,v]] = slope[i]
    const px=x+t*(u-x), py=walkY+t*(crest-walkY)-0.06, pz=z+t*(v-z)
    const k=0.99+0.16*Math.cos(i)
    if(i%3===0)tree(b,px,py,pz,k,true)
    else groveTree(b,px,py,pz,k)
  }
}

// 26 的透空木格栅。两段廊架折转 45°，共用角平分线上的一对柱，石坪、梁和椽都接到同一截面。
function pergola(b: ModelBuilder) {
  const wood = b.pixel?'grille':'deck'
  const section = (offset:number):P[] => {
    const s=offset*Math.SQRT1_2
    return [
      [galleryStart[0]+s,galleryStart[1]-s],
      [146.4+offset,-166.8-offset*Math.tan(Math.PI/8)],
      [146.4+offset,-155.8],
    ]
  }
  const strip=(left:number,right:number)=>[...section(left),...section(right).reverse()]
  b.slab(b.pixel?'granite':'seam',strip(-2,2),crest,upperY)
  for (const r of [-1.72,1.72]) {
    b.slab(wood,strip(r-0.115,r+0.115),upperY+2.97,upperY+3.25)
  }
  for (let run=0;run<2;run++) {
    const at=(t:number,r:number):P=>{
      const line=section(r)
      const [x,z]=line[run], [u,v]=line[run+1]
      return [x+t*(u-x),z+t*(v-z)]
    }
    for (const r of [-1.72,1.72]) for (let i=0;i<=3;i++) {
      // 两端各留一段出檐，让柱础完全落在铺石上。
      const t=(run===0 ? 0.03 : 0)+0.97*i/3, [x,z]=at(t,r)
      if (!run || i) {
        b.box(wood,x,upperY+1.5,z,0.22,3,0.22)
        b.box('stone',x,upperY+0.21,z,0.33,0.42,0.33)
      }
      for (const side of [-1,1]) if (i+side>=0 && i+side<=3) {
        b.panel(wood,x,z,...at(t+0.064*side,r),upperY+2.23,upperY+2.41,0.12,0.68)
      }
    }
    const count=run?14:16
    for (let i=run;i<=count;i++) {
      b.panel('deck',...at(i/count,-2.42),...at(i/count,2.42),upperY+3.245,upperY+3.435,0.18)
    }
    b.panel('deck',...at(0.15,1.21),...at(0.85,1.21),upperY+0.445,upperY+0.575,0.69)
    for (const t of [0.18,0.5,0.82]) {
      b.panel(wood,...at(t,0.96),...at(t,1.46),upperY,upperY+0.46,0.19)
    }
  }
  stones(b,[146.4,-155.8],[146.4,-154.3],1.9,crest)
}

function pavilion(b:ModelBuilder,cx:number,cz:number) {
  const wood=b.pixel?'grille':'deck'
  b.box('stone',cx,crest+0.07,cz,4.61,0.14,4.61)
  const corners = [[1,1],[1,-1],[-1,-1],[-1,1]]
  const roofPoint = ([u,v]: number[], r: number, h: number) =>
    new Vector3(cx+r*u,crest+h,cz+r*v)
  for (const [i,a] of corners.entries()) {
    const c = corners[(i+1)%4]
    b.box(wood,cx+a[0]*1.79,crest+1.61,cz+a[1]*1.79,0.24,2.96,0.24)
    b.face('roof',roofPoint(a,2.81,3.36),roofPoint(c,2.81,3.36),
      roofPoint(c,0.32,4.72),roofPoint(a,0.32,4.72))
  }
  b.box(wood,cx,crest+3.15,cz,4.76,0.2,4.76)
  b.box('roof',cx,crest+3.29,cz,5.62,0.14,5.62)
  b.box('metal',cx,crest+4.84,cz,0.65,0.26,0.65)
}

// 25 的灰石方柱。保留坡顶原有一列，另补踏石旁三根和月洞门外平台两根。
function stonePosts(b:ModelBuilder) {
  const post=(x:number,y:number,z:number)=>{
    b.box(b.pixel?'metroStone':'stone',x,y+1.34,z,0.47,2.68,0.47)
  }
  for (let i=0;i<6;i++) post(134.1,crest,-149.8-i*1.9)
  post(138.2,crest,-178.3)
  post(132.4,crest,-176.6)
  post(129.2,crest,-179.8)
  for (const x of [111.05,113.95]) post(x,plazaY,-148.65)
}

export function hallGarden(b: ModelBuilder) {
  moonGate(b)
  lowerCourt(b)
  gardenWalls(b)
  hillside(b)
  pergola(b)
  pavilion(b,146.4,-152)
  pavilion(b,128.5,-149.4)
  stonePosts(b)
  // 树列靠边成组，广场向南可从竹丛和树干之间望回月洞门。
  for (const [x,z] of [
    [77,-138],[84,-142],[94,-138],[98,-141],[106,-137],[108.5,-142],[111.7,-145.6],
    [92,-155],[99,-160],[102,-165],[104,-152],[104,-144],[106.8,-155],[106,-171],
    [110,-170.2],[121.4,-151],[133,-136.5],[137,-135.7],[155,-136],[160,-144],
    [113,-184],[118,-190],[132,-195],[131,-199],[138,-196],
  ]) groveTree(b,x,walkY,z,0.9+0.19*Math.sin(x+z*0.93))
  for (const [x,z] of [[82,-137],[89,-137],[101.9,-137.7],[112,-137],[149,-135.1],[127,-198]]) {
    tree(b,x,walkY,z,1.14+0.15*Math.cos(x),true)
  }
  for (const [x,z] of [[125,-174],[135,-183],[139,-151]]) tree(b,x,crest,z,0.96,true)
}
