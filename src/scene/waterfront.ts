import {
  crossing, groundBed, inlet, lakesideColumns, libraryShore,
  pierPoint, platformEnd, platformY as low, walkY, wallEnd, type PlanPoint,
} from './layout'
import type { ModelBuilder } from './model'

const high = crossing.rise
const stepZ = 16
const join = 7.1
const apron: PlanPoint[] = [
  pierPoint(crossing.turn, join), [54, -10.6], [60.9, -1.45], [65.7, 8.6], [66.9, stepZ],
]
const lookout: PlanPoint[] = [
  [66.9, stepZ + 0.8], [72.4, 21], [72.4, 33], [75.2, 33],
  [75.2, 37.8], [71.2, 37.8], [68, 42],
]

// 沿折线布柱。每根扶手和中间横档都止于转角，支撑桩从台板底下进入水面。
export function rail(b: ModelBuilder, points: PlanPoint[], level: number | number[], raised = false) {
  const height = (i: number) => typeof level === 'number' ? level : level[i]
  const post = (x: number, z: number, y: number) => {
    b.box('metal', x, y + 0.48, z, 0.1, 1.02, 0.1)
    b.box('metal', x, y + 0.06, z, 0.23, 0.12, 0.23)
  }
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [u, v] = points[i]
    const y = height(i-1), rise = height(i)-y
    const pieces = Math.ceil(Math.hypot(u - x, v - z) / 2.35)
    for (let j = 0; j < pieces; j++) post(x + (u - x)*j/pieces, z + (v - z)*j/pieces, y+rise*j/pieces)
    for (const h of [0.26, 0.5, 0.74]) b.panel('trim', x, z, u, v, y+h, y+h+0.042, 0.045, rise)
    b.panel('deck', x, z, u, v, y+0.96, y+1.06, 0.14, rise)
    b.panel('metal', x, z, u, v, y-0.105, y-0.035, 0.12, rise)
    if (raised) {
      const count = Math.ceil(pieces / 2)
      for (let j = 0; j < count; j++) {
        const px = x + (u - x)*j/count, pz = z + (v - z)*j/count
        const top = y+rise*j/count-0.14
        b.cylinder('stone', px, (top+groundBed)/2, pz, 0.14, 0.14, top-groundBed, 8)
      }
      b.panel('stone', x, z, u, v, y-0.25, y-0.1, 0.24, rise)
    }
  }
  post(...points[points.length - 1],height(points.length-1))
}

function entranceWalk(b: ModelBuilder) {
  const { halfWidth: w, turn, end, tread } = crossing
  b.panel('deck', ...pierPoint(0,0), ...pierPoint(end,0), -0.19,0,2*w)
  // 馆 002：南边的三级木阶能各站几个人。湖 002：北边三级石阶落到广场。
  for (let i=0; i<3; i++) {
    const a = -i*tread
    b.panel('deck', ...pierPoint(a-tread,0), ...pierPoint(a,0), -0.11,high*(i+1)/3,2*w)
    b.panel('metal', ...pierPoint(a,-w), ...pierPoint(a,w), high*i/3,high*i/3+0.04,0.04)
  }
  for (let i=1; i<=2; i++) {
    b.panel('stone', ...pierPoint(end+(i-1)*0.42,0), ...pierPoint(end+i*0.42,0), walkY,walkY*i/3,2*w)
  }
  // 从最后一块木阶接入门口铺地，台侧留一条贴墙绿篱。
  const door = -3*tread
  for (let i=0; i<3; i++) {
    const outer = -0.25-i*0.38, center = (outer+3.25)/2
    b.panel('stone', ...pierPoint(door,center), ...pierPoint(-12.6-i*0.38,center),
      0,high*(3-i)/3,3.25-outer)
    if (i>0) {
      const s = door-(i-0.5)*0.38
      b.panel('stone', ...pierPoint(s,-w), ...pierPoint(s,outer+0.38), 0,high*(3-i)/3,0.38)
    }
  }
  b.panel('leaf', ...pierPoint(door+1.9,2.6), ...pierPoint(0,2.6), 0,0.89,1.11)
  // 丁字接口不横穿栏杆。东侧扶手随连接板抬升，西侧直接接绿地。
  b.panel('deck', ...pierPoint(turn/2,w), ...pierPoint(turn/2,join), -0.2,0,turn,high)
  rail(b, [pierPoint(end,w), pierPoint(turn,w), ...apron], [0,0,...apron.map(()=>high)], true)
  for (const [x,z] of lakesideColumns) {
    const top = walkY+11.5
    b.cylinder('wall',x,(top+groundBed)/2,z,0.64,0.64,top-groundBed,24)
    b.cylinder('trim',x,top+0.045,z,0.662,0.662,0.09,24)
  }
}

export function waterfront(b: ModelBuilder) {
  const coast = libraryShore
  for (let i = 1; i < coast.length; i++) {
    const a = coast[i - 1], c = coast[i]
    const h = i <= inlet.length+2 ? -0.43 : 0.02
    b.panel('stone', ...a, ...c, groundBed, h, 0.25)
    if (i < inlet.length || i > inlet.length + 9) {
      b.panel('trim', ...a, ...c, h, h + 0.075, 0.32)
    }
  }

  // 湖 003–005，通信馆旁上木道，再经两级踏步下到架空观景台。
  entranceWalk(b)
  b.slab('deck', [...apron, [60, stepZ], [56, 3], [48, -7], pierPoint(0,join)], -0.12, high)
  b.slab('deck', [[60, stepZ], [66.9, stepZ], [66.9, stepZ+0.4], [60, stepZ+0.4]], -0.1, (high+low)/2)
  b.slab('deck', [
    [60, stepZ+0.4], [66.9, stepZ+0.4], ...lookout, [61, 41], [61, 35], [60, 26],
  ], low-0.18, low)
  rail(b, lookout, low, true)
  b.extrude('deck', [[stepZ,high+0.96], [stepZ,high+1.06],
    [stepZ+0.8,low+1.06], [stepZ+0.8,low+0.96]], 66.83,66.97,'x')
  // 湖 013：内外两角与环湖短阶共用端点。
  const bend: PlanPoint[] = [[68, 42], [70.5, 44.6], [76.6, 47.8], platformEnd]
  b.slab('deck', [[61, 41], ...bend, wallEnd, [74, 50.7], [66.8, 46.9]], -0.09, low)
  rail(b, bend, low)
  for (const [x, z, angle] of [[60.4, 10.8, 0.37], [62.55, 20, 0.15], [63, 26.5, 0.02]]) {
    const y = z < stepZ ? high : low
    b.box('wall', x, y+0.18, z, 0.86, 0.36, 5.7, angle)
    b.box('leaf', x, y+0.61, z, 0.91, 0.65, 5.5, angle)
  }
}
