import { Vector3 } from 'three'
import { courtY } from './fanPlaza'
import { hallFront as front, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

const roof = 13.7
const westLanding = courtY+3.06
const northLanding = courtY+2.38
const corner = front(61)
const jamb = front(33.6)
const northWall = -90
const southWall = -49
type Position = (along: number, out: number) => PlanPoint

// 局部平面按立面展开。开间宽度、分格、挑檐和侧框都沿同一基线放样。
function glazing(b: ModelBuilder, at: Position, center: number, width: number,
  bottom: number, top: number, cols: number, rows: number, door = false) {
  const left = center-width/2, right = center+width/2
  const frame = b.pixel ? 'frame' : 'metal'
  b.panel('shadow',...at(left-0.12,0.025),...at(right+0.12,0.025),bottom-0.08,top+0.09,0.08)
  b.panel(door ? 'darkGlass' : 'glass',...at(left,0.08),...at(right,0.08),bottom,top,0.065)
  for (let i=0; i<=cols; i++) {
    const u = left + width*i/cols
    b.panel(frame,...at(u-0.048,0.14),...at(u+0.048,0.14),bottom,top,0.09)
  }
  for (let i=0; i<=rows; i++) {
    const y = bottom + (top-bottom)*i/rows
    b.panel(i===0 ? 'trim' : frame,...at(left,0.14),...at(right,0.14),y-0.045,y+0.045,0.1)
  }
}

// 从台阶顶沿外法线向低处排列，扶手按同一坡度下降。平台和最后一级分开。
function flight(b: ModelBuilder, at: Position, width: number, top: number, count: number,
  tread: number, rails: number[]) {
  const half = width/2, rise = (top-courtY)/count
  for (let i=0; i<count; i++) {
    const y = top-i*rise, v = (i+0.5)*tread
    b.panel(b.pixel ? 'steps' : 'stone',...at(-half,v),...at(half,v),courtY,y,tread)
    const edge = v+tread/2-0.045
    b.panel(b.pixel ? 'nosing' : 'trim',...at(-half,edge),...at(half,edge),y,y+0.012,0.09)
  }
  for (const u of rails) {
    const n = Math.ceil(count/4)
    for (let j=0; j<=n; j++) {
      const i = Math.round((count-1)*j/n), [x,z] = at(u,(i+0.5)*tread)
      b.cylinder('metal',x,top-i*rise+0.47,z,0.048,0.048,0.94,6)
    }
    for (const h of [0.48,0.94])
      b.panel('metal',...at(u,0),...at(u,count*tread),top+h+rise/2-0.04,top+h+rise/2+0.04,0.084,courtY-top)
  }
}

// 001、018：三片张拉膜共用檐口。分别生成上下表面，低机位能看到膜底和斜撑。
function canopy(b: ModelBuilder) {
  const west = 69.95, east = 75.96, span = 5.1
  const low = 7.78
  for (let k=0; k<3; k++) {
    const z = -70.56+span*(k+0.5)
    const point = (i: number,j: number) => {
      const u = i/4-1, v = j/4-1
      const h = 2.24*(1-Math.abs(u))**1.6*(1-Math.abs(v))**1.6
      return new Vector3(west+(east-west)*i/8,low+h,z+span*v/2)
    }
    for (let i=0; i<8; i++) {
      for (let j=0; j<8; j++) {
        const a = point(i,j), c = point(i,j+1), d = point(i+1,j+1), e = point(i+1,j)
        b.face('trim',a,c,d,e)
        b.face('trim',e,d,c,a)
      }
    }
    const peak = point(4,4)
    b.cylinder('metal',peak.x,peak.y+0.18,z,0.1,0.16,0.46,8)
    for (const side of [-1,1]) {
      const end = z+side*span/2
      b.panel('metal',west,end,peak.x,z,low-0.07,low+0.025,0.075,peak.y-low)
      b.panel('metal',peak.x,z,75.8,end,peak.y+0.25,peak.y+0.31,0.07,2.6)
      b.panel('metal',west,end,east,z-side*span/2,low-0.2,low-0.12,0.09)
    }
  }
  for (let j=0; j<=3; j++) {
    const z = -70.56+span*j
    b.panel('metal',west,z,east,z,low-0.14,low,0.13)
  }
  b.box('trim',west,low-0.07,-62.91,0.16,0.14,span*3)
}

function westEntrance(b: ModelBuilder) {
  const west: Position = (d,out) => [76-out,-d]
  const frame: Position = (s,out) => front(s,-out)
  // 湖 002 和长道 014：两处支点接续三根临水独立柱，横梁跨过主梯。
  b.panel('hallWall',...front(-1.95),...front(1.95),courtY,roof,1.76)
  const [x,z] = front(8.4)
  b.cylinder('hallWall',x,(courtY+roof)/2,z,0.67,0.67,roof-courtY,20)
  b.panel('hallWall',...front(-1.95),...jamb,roof-1.46,roof,1.75)
  b.panel('trim',...front(-1.95),...front(33.6),roof,roof+0.13,1.82)
  b.panel('stone',...front(-1.95),...front(1.95),courtY,courtY+0.27,1.8)
  // 题字位置用抽象的金属短笔画保留远景节奏。
  if (b.pixel) {
    for (let i=0; i<7; i++) {
      const y = 11.72-i*1.18
      b.panel('brass',...frame(-0.38,0.94),...frame(0.38,0.94),y,y+0.16,0.13)
      b.panel('brass',...frame(-0.09,0.94),...frame(0.09,0.94),y-0.43,y+0.38,0.14)
      const dx = i%2 ? 0.14 : -0.14
      b.panel('brass',...frame(dx-0.28,0.94),...frame(dx+0.28,0.94),y-0.33,y-0.19,0.13)
    }
  }
  // 西入口大台阶朝正西，门框与主梯斜交。
  const depth = 76-jamb[0], middle = -62.91
  b.box('hallWall',76-depth/2,(courtY+westLanding)/2,middle,depth,westLanding-courtY,15.74)
  flight(b,(u,v) => [jamb[0]-v,middle+u],15.74,westLanding,18,0.43,[-7.69,-5.52,5.52,7.69])
  for (const offset of [-1,1]) {
    const side = middle+offset*7.69
    for (const h of [0.48,0.94])
      b.panel('metal',jamb[0],side,76,side,westLanding+h-0.04,westLanding+h+0.04,0.09)
    for (let i=0; i<=4; i++) b.cylinder('metal',76-i*depth/4,westLanding+0.47,side,0.05,0.05,0.94,6)
  }
  for (let j=0; j<4; j++) b.box('darkGlass',71+j*1.33,1,-55,0.78,0.65,0.1)
  b.box('trim',73.1,westLanding,-55,5.98,0.16,0.26)
  glazing(b,west,62.91,15.12,westLanding,12.64,10,5)
  for (const d of [59.9,65.92]) {
    b.box('trim',75.65,westLanding+1.6,-d,0.43,3.2,5.07)
    glazing(b,(u,v) => [75.43-v,-u],d,4.68,westLanding,westLanding+2.98,4,1,true)
  }
  canopy(b)

  // 西侧斜墙从玻璃窗带过渡到狭缝高窗和贯通的角部凹口。
  glazing(b,frame,38,5.95,3.15,11.86,2,6)
  glazing(b,frame,45.7,3.08,3.34,6.28,3,2)
  for (const s of [42.2,43.6]) glazing(b,frame,s,0.87,4.15,6.2,1,1)
  for (const s of [49.6,51.5]) glazing(b,frame,s,1.01,3.29,11.85,1,4)
  for (const s of [39.4,41.35,45.1,47.6])
    b.panel('stone',...frame(s-0.055,0.15),...frame(s+0.055,0.15),1.26,3.1,0.15)
  for (const s of [45,47.48]) glazing(b,frame,s,0.84,10.72,11.67,1,1)
  for (const s of [47.6,45.1,41.35,39.4]) glazing(b,frame,s,0.8,0.58,1.25,1,1)
  glazing(b,frame,43.2,1.57,courtY,1.93,1,1,true)
  b.panel('stone',...frame(41.87,0.58),...frame(44.53,0.58),1.98,2.17,1.2)
}

function northSide(b: ModelBuilder) {
  const north: Position = (x,out) => [x,northWall-out]
  const recess: Position = (x,out) => [x,-88.5-out]
  glazing(b,recess,101.5,10.6,northLanding,12.55,7,5)
  b.box('glass',101.5,6.35,-90.03,11,0.16,3.17)
  for (let i=0; i<=6; i++) b.box('metal',96.3+1.72*i,6.23,-90.1,0.11,0.13,3.18)
  b.box('stone',101.5,northLanding+1.61,-88.8,5.6,3.22,0.39)
  glazing(b,(x,v) => [x,-89-v],101.5,5.05,northLanding,northLanding+3,4,1,true)
  b.box('stone',101.5,(courtY+northLanding)/2,-89.93,10.9,northLanding-courtY,2.86)
  flight(b,(u,v) => [101.5+u,-91.36-v],10.9,northLanding,14,0.4,[-5.3,5.3])
  for (let i=0; i<4; i++) {
    const x = 111.5+7*i
    glazing(b,north,x,6.6,7.52,11.98,6,4)
    const offsets = i===0 ? [-1,1] : [-1.75,0,1.75]
    for (const dx of offsets) glazing(b,north,x+dx,0.96,1.75,5.91,1,3)
  }
  for (let i=0; i<=4; i++) b.box('hallWall',107.8+6.96*i,6.65,-90.19,0.37,13.64,0.45)
  // 012、013：西北角正面和侧面都能看进凹口，内部圆柱独立落地。
  b.cylinder('hallWall',85.36,6.3,-91.24,0.98,0.98,13.3,20)
  b.panel('hallWall',...front(58.2),...corner,courtY,roof,1.22)
  b.panel('hallWall',...front(54),...front(54,6),courtY,roof,0.28)
  const a = front(54,6)
  glazing(b,(u,out) => [a[0]+u,a[1]+(-88.5-a[1])*u/(94-a[0])-out],
    (94-a[0])/2,94-a[0]-0.3,1.05,12.43,5,5)
}

function backWalls(b: ModelBuilder) {
  const south: Position = (x,out) => [x,southWall+out]
  for (const x of [81.7,83.1,88.1,89.5]) glazing(b,south,x,0.9,4,7.68,1,2)
  for (const x of [82,83.58]) glazing(b,south,x,0.79,10.52,11.36,1,1)
  for (let i=0; i<3; i++) {
    const x = 115+8*i
    glazing(b,south,x,7.5,6.85,10.04,7,3)
    if (i>0) for (const dx of [-2,0,2]) glazing(b,south,x+dx,1.04,0.96,5.35,1,3)
  }
  for (const x of [87,114]) {
    glazing(b,south,x,1.95,courtY,2.03,2,1,true)
    b.box('stone',x,2.34,-48.28,3.65,0.23,1.52)
  }
  const top = courtY+1.87
  glazing(b,south,101,1.85,top,top+2.2,1,1,true)
  b.box('hallWall',101,(top+courtY)/2,-47.94,4.2,top-courtY,2.12)
  b.box('stone',101,4.58,-47.9,5.63,0.25,2.36)
  for (const side of [-1,1])
    flight(b,(u,v) => [101+side*(2.1+v),-47.94+u],2.12,top,11,0.32,[0.9])
  // 004–006：低门旁的外机和高墙上方的成排通风口。
  for (const x of [82,84,90.4,92.4,94.4,117]) {
    b.box('trim',x,0.12,-48.58,1.52,1.1,0.81)
    b.box('louver',x,0.13,-48.15,1.21,0.8,0.07)
  }
  for (const x of [78,91.45,109.55,134.45])
    b.cylinder('stone',x,6.42,-48.8,0.084,0.084,13.7,8)
  for (let i=0; i<8; i++) b.box('louver',95+i*1.93,12.76,-48.96,0.56,0.97,0.14)

  // 东端附房退台与六扇横窗。
  b.box('hallWall',138.5,3.25,-66.5,5,7.36,31)
  b.box('stone',138.5,6.99,-66.5,5.26,0.19,31.3)
  b.box('roof',138.5,7.1,-66.5,4.92,0.06,30.95)
  for (let i=0; i<6; i++) glazing(b,(d,v) => [141+v,-d],54+i*5,2.08,4.16,5.39,2,1)
  glazing(b,(d,v) => [136+v,-d],85.8,3.56,0.76,4.64,1,3,true)
  b.box('stone',137.6,4.91,-85.8,3.4,0.26,4.6)
  flight(b,(u,v) => [136+v,-85.8+u],4.2,0.76,7,0.37,[])
  glazing(b,(x,v) => [x,-51+v],138.2,1.63,0.59,2.91,1,1,true)
  flight(b,(u,v) => [138.2+u,-51+v],2.2,0.59,6,0.37,[])
}

export function activityCenter(b: ModelBuilder) {
  // 俯视图 001、002：西端斜切，北入口退入，浅色屋顶高于周圈平屋面。
  const south: PlanPoint[] = [[136,southWall],[76,southWall],[76,jamb[1]],jamb]
  const north: PlanPoint[] = [[94,-88.5],[96,northWall],[96,-88.5],[107,-88.5],[107,northWall],[136,northWall]]
  const outline: PlanPoint[] = [...south,corner,[96,northWall],[136,northWall]]
  b.slab('hallWall',[...south,front(54),front(54,6),...north],courtY,12.55)
  b.slab('hallWall',outline,12.55,roof)
  b.slab('roof',outline,roof,roof+0.08)
  outline.forEach((p,i) => {
    const q = outline[(i+1)%outline.length]
    b.panel('stone',...p,...q,roof,roof+0.36,0.25)
    b.panel('trim',...p,...q,roof+0.36,roof+0.47,0.32)
  })
  b.box('hallWall',108,15.48,-68,46,3.56,30)
  b.box('trim',108,17.26,-68,46.32,0.21,30.32)
  b.box(b.pixel ? 'hallRoof' : 'trim',108,17.39,-68,45.6,0.12,29.6)
  for (const side of [-1,1]) {
    b.box('hallWall',108,17.65,-68+14.98*side,46.2,0.63,0.24)
    b.box('hallWall',108+22.98*side,17.65,-68,0.24,0.63,29.72)
    for (let i=0; i<3; i++) {
      const x = 91+i*15.8, z = -68+17.24*side
      b.box('stone',x,14.06,z,3.53,0.61,1.3)
      b.box('louver',x,14.39,z,3.42,0.06,1.16)
    }
  }
  for (let i=0; i<9; i++) b.box('louver',96+i*1.75,15.5,-83.1,0.64,1.28,0.22)
  westEntrance(b)
  northSide(b)
  backWalls(b)
}
