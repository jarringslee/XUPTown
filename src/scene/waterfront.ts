import { bank, groundBed, inlet, lakeLevel, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

const low = 0.065
const high = low + 0.34
const stepZ = 16
const apron: PlanPoint[] = [
  [44, -17.6], [54, -10.6], [60.9, -1.45], [65.7, 8.6], [66.9, stepZ],
]
const lookout: PlanPoint[] = [
  [66.9, stepZ + 0.8], [72.4, 21], [72.4, 33], [75.2, 33],
  [75.2, 37.8], [71.2, 37.8], [68, 42],
]

// 沿折线布柱。每根扶手和中间横档都止于转角，支撑桩从台板底下进入水面。
function rail(b: ModelBuilder, points: PlanPoint[], y: number, raised = false) {
  const post = (x: number, z: number) => {
    b.box('metal', x, y + 0.48, z, 0.1, 1.02, 0.1)
    b.box('metal', x, y + 0.06, z, 0.23, 0.12, 0.23)
  }
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [u, v] = points[i]
    const pieces = Math.ceil(Math.hypot(u - x, v - z) / 2.35)
    for (let j = 0; j < pieces; j++) post(x + (u - x)*j/pieces, z + (v - z)*j/pieces)
    for (const h of [0.26, 0.5, 0.74]) b.panel('trim', x, z, u, v, y+h, y+h+0.042, 0.045)
    b.panel('deck', x, z, u, v, y+0.96, y+1.06, 0.14)
    b.panel('metal', x, z, u, v, y-0.105, y-0.035, 0.12)
    if (raised) {
      const count = Math.ceil(pieces / 2)
      for (let j = 0; j < count; j++) {
        const px = x + (u - x)*j/count, pz = z + (v - z)*j/count
        b.cylinder('stone', px, (y + groundBed)/2 - 0.07, pz, 0.14, 0.14, y-groundBed-0.14, 8)
      }
      b.panel('stone', x, z, u, v, y-0.25, y-0.1, 0.24)
    }
  }
  post(...points[points.length - 1])
}

export function waterfront(b: ModelBuilder) {
  // 水面只延伸到场地切边。挡墙沿实岸走，平台下露出一段水。
  const coast = [...inlet, ...bank]
  b.slab('lake', coast, groundBed, lakeLevel)
  for (let i = 1; i < coast.length; i++) {
    const a = coast[i - 1], c = coast[i]
    const h = i < inlet.length ? -0.43 : i === inlet.length ? -0.09 : 0.02
    b.panel('stone', ...a, ...c, groundBed, h, 0.25)
    if (i < inlet.length || i > inlet.length + 7) {
      b.panel('trim', ...a, ...c, h, h + 0.075, 0.32)
    }
  }

  // 湖 003–005，通信馆旁上木道，再经两级踏步下到架空观景台。
  b.slab('deck', [...apron, [60, stepZ], [56, 3], [48, -7], [39, -13], [39, -17.6]], -0.12, high)
  for (let i = 0; i < 2; i++) {
    const h = high * (2-i) / 3
    b.box('deck', 38.8-i*0.4, h/2, -15.22, 0.4, h, 4.5)
  }
  b.slab('deck', [[60, stepZ], [66.9, stepZ], [66.9, stepZ+0.4], [60, stepZ+0.4]], -0.1, (high+low)/2)
  b.slab('deck', [
    [60, stepZ+0.4], [66.9, stepZ+0.4], ...lookout, [61, 41], [61, 35], [60, 26],
  ], low-0.18, low)
  rail(b, apron, high)
  rail(b, lookout, low, true)
  rail(b, [inlet[inlet.length-1], [43,-17.6], apron[0]], 0)
  b.extrude('deck', [[stepZ,high+0.96], [stepZ,high+1.06],
    [stepZ+0.8,low+1.06], [stepZ+0.8,low+0.96]], 66.83,66.97,'x')
  // 馆 025、湖 013：接上石墙边的一小段木道，留出后续环湖接缝。
  const bend: PlanPoint[] = [[68, 42], [70.5, 44.6], [76.6, 47.8], [81.2, 49]]
  b.slab('deck', [[61, 41], ...bend, [79.6, 52.1], [74, 50.7], [66.8, 46.9]], -0.09, low)
  rail(b, bend, low)
  for (const [x, z, angle] of [[60.4, 10.8, 0.37], [62.55, 20, 0.15], [63, 26.5, 0.02]]) {
    const y = z < stepZ ? high : low
    b.box('wall', x, y+0.18, z, 0.86, 0.36, 5.7, angle)
    b.box('leaf', x, y+0.61, z, 0.91, 0.65, 5.5, angle)
  }
}
