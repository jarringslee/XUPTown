import { avenue, groundBed as bed, junctions, walkY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

const { halfWidth, halfChannel, circle, radius, start, end } = avenue
const laneWidth = halfWidth - halfChannel
const laneCenter = (halfWidth + halfChannel) / 2
const floor = bed + 0.07

// 006、008：石板下方有支脚，两边与中槽保持窄缝。
function crossing(b: ModelBuilder, distance: number) {
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      const x = (col - 1.5) * 0.76, z = -distance + (row - 1.5) * 0.88
      const under = walkY - 0.1
      b.box('roof', x, (floor + under)/2, z, 0.38, under-floor, 0.42)
      b.box('stone', x, walkY-0.05, z, 0.62, 0.1, 0.66)
    }
  }
}

// 011–014：两侧铺地沿外圆切开，南北保留中槽入口。圆台和踏板之间能看到槽底。
function stoneCircle(b: ModelBuilder) {
  const point = (angle: number, r: number): PlanPoint =>
    [r*Math.cos(angle), -circle+r*Math.sin(angle)]
  const limit = Math.acos(halfChannel / radius)
  const reach = radius * Math.sin(limit)
  for (const side of [-1, 1]) {
    const edge: PlanPoint[] = []
    for (let i = 0; i <= 32; i++) {
      const [x,z] = point(limit * (i/16-1), radius)
      edge.push([side*x,z])
    }
    b.slab('paving', [
      [side*halfWidth,-circle-8], [side*halfChannel,-circle-8], ...edge,
      [side*halfChannel,-circle+8], [side*halfWidth,-circle+8],
    ], bed, walkY)
    for (const dir of [-1, 1]) {
      b.box('stone', side*(halfChannel+0.1), walkY, -circle+dir*(8+reach)/2, 0.2, 0.05, 8-reach)
    }
  }
  b.cylinder('metal', 0, floor-0.03, -circle, radius+0.08, radius+0.08, 0.07, 64)
  const rock = b.pixel ? 'rock' : 'shadow'
  const platform = walkY + 0.055
  b.cylinder('stone', 0, (platform+floor)/2, -circle, 5.55, 5.55, platform-floor, 64)
  b.cylinder(rock, 0, platform, -circle, 4.98, 4.98, 0.036, 64)
  b.cylinder('paving', 0, platform+0.012, -circle, 4.67, 4.67, 0.04, 64)
  for (let i = 0; i < 16; i++) {
    const a = i*Math.PI/8
    if (i%8 === 4) continue
    const p = (r: number, side: number) => point(a + side*0.137, r)
    b.slab('stone', [p(5.74,-1),p(6.5,-1),p(6.5,1),p(5.74,1)], walkY-0.16, walkY-0.055)
    for (const sign of [-1,1]) {
      const [x,z] = point(a+sign*0.084,6.12)
      b.box('roof', x, (floor+walkY-0.16)/2, z, 0.32, walkY-0.16-floor, 0.22, -a)
    }
  }
  // 高低和卧向错开，沿中轴回望时能越过景石看到门厅。
  const stones = [
    [-2.09,0.24,0.87,1.33,0.95], [-0.55,1.1,1.53,1.16,1.17], [1.63,1.26,0.88,0.93,0.73],
    [0.45,-0.28,1.43,0.77,0.84], [-0.63,-2,1.65,0.52,0.75], [1.64,-1.12,0.84,0.46,0.75],
    [2.71,0.18,0.62,0.91,0.71], [-2.45,-0.94,0.6,0.4,0.58],
  ]
  for (const [x,d,w,h,l] of stones) {
    b.crown(rock, x, platform+h*0.38, -circle+d, w,h*0.84,l,x*0.9)
  }
  for (let i = 0; i < 30; i++) {
    const [x,z] = point(i*2.4, 2.4 + i%5*0.35)
    const size = 0.12 + i%4*0.04
    b.crown(i%3 ? 'stone' : rock, x, platform+0.08, z, size, size*0.67, size*0.8, i)
  }
}

// 每对砖面比浅色收边略低。分级在模块内消化，避免跨越树林时累计高差。
function panels(b: ModelBuilder, from: number, to: number) {
  const pitch = (to-from)/3
  for (let i = 0; i < 3; i++) {
    const d = from + pitch*i
    b.box('roof', 0, floor+0.035, -d, 2*halfChannel, 0.07, 0.21)
    for (const side of [-1,1]) {
      const x = side*laneCenter, z = -d-pitch/2
      b.box('stone', x, (bed+walkY)/2, z, laneWidth, walkY-bed, pitch)
      b.box(b.pixel ? 'brickWalk' : 'paving', x, walkY+0.045, z, laneWidth-1.07, 0.09, pitch-1.1)
      b.box('seam', x, walkY+0.014, z+pitch/2-0.09, laneWidth, 0.028, 0.18)
      b.box('stone', side*(halfChannel+0.1), walkY+0.05, z, 0.2, 0.10, pitch)
    }
  }
}

// 实拍 002。正面朝北，画面从左到右对应 X 从大到小。字形共用 64 × 12 的局部网格。
function northSign(b: ModelBuilder) {
  const z = -end + 5.6, base = walkY + 0.3
  b.extrude(b.pixel ? 'grille' : 'metal', [
    [-3.2,walkY], [3.2,walkY], [2.96,base], [-2.96,base],
  ], z-0.48, z+0.48, 'z')

  const outline = (left: number, points: PlanPoint[]) =>
    points.map(([x,y]): PlanPoint => [(32-left-x)*0.09,base+y*0.1])
  function letter(left: number, points: PlanPoint[], hole?: PlanPoint[]) {
    b.extrude(b.pixel ? 'letterWhite' : 'trim', outline(left,points), z-0.14, z+0.14, 'z',
      hole ? [outline(left,hole)] : [])
  }

  letter(0, [[0,0],[3,0],[3,12],[0,12]]) // I
  b.extrude(b.pixel ? 'cafeRed' : 'metal', outline(4, [
    [5.6,0],[2,3.5],[0.5,6],[0,8],[0.3,10],[1.5,11.5],[3,12],[4.5,11.8],[6,10.6],
    [7.5,11.8],[9,12],[10.5,11.5],[11.7,10],[12,8],[11.5,6],[10,3.5],[6.4,0],
  ]), z-0.16, z+0.16, 'z')
  letter(17, [ // X
    [0,0],[3.2,0],[5.5,3.9],[7.8,0],[11,0],[7.2,6],
    [11,12],[7.8,12],[5.5,8.1],[3.2,12],[0,12],[3.8,6],
  ])
  letter(29.5, [ // U
    [0,12],[0,4],[0.4,2.2],[1.6,0.8],[3.5,0],[6.5,0],[8.4,0.8],[9.6,2.2],[10,4],[10,12],
    [7.3,12],[7.3,4],[6.8,2.9],[5.9,2.3],[4.1,2.3],[3.2,2.9],[2.7,4],[2.7,12],
  ])
  letter(41, [ // P
    [0,0],[2.7,0],[2.7,4.3],[6.5,4.3],[8.4,4.8],[9.6,6],[10,7.5],[10,8.9],
    [9.5,10.4],[8.3,11.5],[6.5,12],[0,12],
  ], [[2.7,6.5],[2.7,9.8],[6.1,9.8],[7,9.4],[7.4,8.2],[7,7],[6.1,6.5]])
  letter(53, [[0,12],[11,12],[11,9.7],[6.9,9.7],[6.9,0],[4.1,0],[4.1,9.7],[0,9.7]]) // T
}

export function promenade(b: ModelBuilder) {
  const tread = 0.46
  const northApron = end - 23
  b.box('metal', 0, (floor+bed)/2, -(northApron+start)/2, 2*halfChannel, floor-bed, northApron-start)
  for (let i = 0; i < 4; i++) {
    const top = -0.17*(i+1)
    b.box('roof', 0, (bed+top)/2, -start-(i+0.5)*tread, 2*halfChannel, top-bed, tread)
  }
  const first = avenue.firstStones
  for (const side of [-1,1]) {
    const x = side*laneCenter
    for (let i = 0; i < 2; i++) {
      const top = walkY*(i+1)/3
      b.box('stone', x, (bed+top)/2, -start-(i+0.5)*tread, laneWidth, top-bed, tread)
    }
    const depth = first-7-start-2*tread
    b.box('paving', x, (bed+walkY)/2, -start-2*tread-depth/2, laneWidth, walkY-bed, depth)
    b.box('stone', side*(halfChannel+0.1), walkY, -start-2*tread-depth/2, 0.2, 0.05, depth)
  }
  const [,middle,north] = junctions
  for (const d of [first,middle,north]) {
    crossing(b,d)
    for (const side of [-1,1]) {
      b.box(b.pixel ? 'walkInlay' : 'paving', side*laneCenter, (bed+walkY)/2, -d, laneWidth, walkY-bed, 14)
      b.box('stone', side*(halfChannel+0.1), walkY, -d, 0.2, 0.05, 14)
    }
  }
  panels(b,first+7,circle-8)
  stoneCircle(b)
  panels(b,circle+8,middle-7)
  panels(b,middle+7,north-7)
  panels(b,north+7,northApron)

  // 北口止于车道这一侧。
  const apron = end-northApron
  b.box(b.pixel ? 'walkInlay' : 'paving', 0, (bed+walkY)/2, -end+apron/2, halfWidth*2, walkY-bed, apron)
  for (let i = -6; i <= 6; i++) {
    b.cylinder('stone', i*1.75, walkY+0.34, -end+0.55, 0.18, 0.21, 0.68, 8)
  }
  northSign(b)
}
