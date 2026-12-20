import { Vector3 } from 'three'
import type { ModelBuilder } from './model'
import { facade, main, plaza, westStair } from './layout'

type Profile = [number, number][]

function steps(b: ModelBuilder) {
  const { steps, lowerSteps, midLandingDepth, stairWidth, centerWidth, landingFront: run } = plaza
  const h = main.landing
  const edge = stairWidth / 2
  const middle = centerWidth / 2
  const tread = (run - midLandingDepth) / steps
  const lowEnd = lowerSteps * tread
  const highStart = lowEnd + midLandingDepth
  const midHeight = h * lowerSteps / steps

  // 实拍 005、009。踏步、侧墙与压顶共用两个折点，平台下方留空。
  const underside: Profile = [
    [run, h-0.58], [highStart, midHeight-0.58], [lowEnd, midHeight-0.58],
    [lowEnd * 0.58 / midHeight, 0], [0, 0],
  ]
  function slope(offset: number): Profile {
    return [[0,offset], [lowEnd,midHeight+offset], [highStart,midHeight+offset], [run,h+offset]]
  }
  function flight(stride: number) {
    const p = [...underside]
    let start = 0
    for (let i = stride; i <= steps; i += stride) {
      const level = h * i / steps
      const end = tread * i + (i >= lowerSteps ? midLandingDepth : 0)
      p.push([start, level], [end, level])
      start = end
    }
    return p
  }

  // 中央窄带每两级一阶，休息平台与两侧齐平。
  b.extrude(b.pixel ? 'cascade' : 'roof', flight(2), -middle, middle, 'x')
  for (const side of [-1, 1]) {
    b.extrude(b.pixel ? 'steps' : 'stone', flight(1), side < 0 ? -edge : middle, side < 0 ? -middle : edge, 'x')
    if (b.pixel) {
      // 迎光踏鼻保持连续，平段只在落差处收边。
      for (let i = 0; i < steps; i++) {
        const z = i*tread + (i >= lowerSteps ? midLandingDepth : 0)
        b.box('nosing', side*(edge+middle)/2, (i+1)*h/steps - 0.024, z+0.033,
          edge-middle, 0.06, 0.09)
      }
    }
    for (const [x, width, height] of [[middle+0.35, 0.78, 0.48], [edge, 0.46, 0.72]]) {
      const inner = side*x-width/2
      const rail = [...underside, ...slope(height)]
      const top = [...slope(height), ...slope(height+0.11).reverse()]
      b.extrude(x === edge ? 'wall' : 'metal', rail, inner, inner+width, 'x')
      b.extrude('trim', top, inner-0.06, inner+width+0.06, 'x')
    }
    for (let i = 0; i < 9; i++) {
      const z = run * (i+0.5)/9
      const y = Math.min(z, lowEnd) * midHeight / lowEnd
        + Math.max(0, z-highStart) * (h-midHeight) / (run-highStart)
      const x = side*(middle+0.36)
      b.cylinder('wall', x, y+0.8, z, 0.31, 0.22, 0.42, 10)
      b.cylinder('metal', x, y+1.02, z, 0.26, 0.26, 0.03, 10)
      if (b.pixel) {
        b.crown('leaf', x, y+1.15, z, 0.31, 0.22, 0.32, i)
        b.box(i % 3 ? 'flowerPink' : 'flowerGold', x+0.08, y+1.35, z, 0.17, 0.15, 0.18)
        b.box('flowerWhite', x-0.11, y+1.28, z-0.08, 0.13, 0.14, 0.14)
      }
    }
  }
}

function pool(b: ModelBuilder) {
  // 实拍 004、005。格栅前的独立小池，和广场另一头的长道水槽分开。
  b.box('shadow', 0, 0.024, -0.24, plaza.centerWidth, 0.055, 0.46)
  for (let i = -18; i <= 18; i++)
    b.box('metal', i*0.17, 0.06, -0.24, 0.054, 0.035, 0.43)

  const size = 4.2
  const rim = 0.22
  const z = -0.48 - size/2
  b.box('water', 0, 0.05, z, size-2*rim, 0.06, size-2*rim)
  for (const side of [-1, 1]) {
    const offset = side*(size-rim)/2
    b.box('metal', 0, 0.08, z+offset, size, 0.16, rim)
    b.box('metal', offset, 0.08, z, rim, 0.16, size-2*rim)
    for (const end of [-1, 1])
      b.box('stone', side*(size/2+0.27), 0.34, z+end*size/2, 0.26, 0.68, 0.26)
  }
}

function arcade(b: ModelBuilder) {
  const left = main.west - westStair.width, right = facade.towerEast
  const z = plaza.landingFront
  const h = main.landing
  const bottom = h-0.58
  const end = westStair.topZ
  // 一块 L 形楼板从正面绕过西北角，直达西侧楼梯的顶级。
  b.slab('stone', [
    [left,z], [right,z], [right,facade.towerFront], [facade.towerWest,facade.towerFront],
    [facade.towerWest,main.front], [main.west,main.front],
    [main.west,end], [left,end],
  ], bottom, h)
  for (let x = facade.towerWest + facade.bay; x >= main.west; x -= facade.bay)
    b.box('wall', x, bottom/2, z+0.86, 0.82, bottom, 0.92)
  for (let pos = end-1; pos > main.front; pos -= 6)
    b.box('wall', left+0.86, bottom/2, pos, 0.92, bottom, 0.82)

  const outer = left+0.22
  const start = main.front
  b.box('wall', outer, h+0.27, (start+end)/2, 0.44, 0.54, end-start)
  b.box('trim', outer, h+0.57, (start+end)/2, 0.50, 0.08, end-start)
  for (let pos = end; pos > start; pos -= 1.85)
    b.box('metal', outer, h+0.8, pos, 0.064, 0.42, 0.064)
  b.box('metal', outer, h+1, (start+end)/2, 0.085, 0.08, end-start)

  const edge = plaza.stairWidth / 2
  for (const [a, c] of [[left, -edge], [edge, right]]) {
    const center = (a+c)/2
    b.box('wall', center, h+0.27, z+0.17, c-a, 0.54, 0.34)
    b.box('trim', center, h+0.57, z+0.17, c-a, 0.08, 0.44)
    for (let x = a; x < c; x += 1.85)
      b.box('metal', x, h+0.8, z+0.17, 0.064, 0.42, 0.064)
    b.box('metal', center, h+1, z+0.17, c-a, 0.08, 0.085)
  }
}

// 上缘近圆，西侧下缘外张。窗沿同一母线计算，旋转观察时不会悬在空中。
function drum(b: ModelBuilder) {
  const { x, z, radius, height } = plaza.drum
  const segments = 40
  const plan: Profile = []
  function point(i: number, y: number, offset = 0) {
    const angle = Math.PI*2*i/segments
    const slope = Math.max(0, Math.cos(angle - 3.68))
    const r = radius + (1-y/height)*3.8*slope + offset
    // 只收平朝楼角的内弧，为二楼转弯留出约两米，保留临街的斜面。
    const dx = Math.cos(angle), dz = Math.sin(angle)
    const reach = dx+dz > 1 ? Math.min(r, 8/(dx+dz)) : r
    return new Vector3(x+reach*dx, y, z+reach*dz)
  }
  for (let i = 0; i < segments; i++) {
    const top = point(i, height)
    plan.push([top.x, top.z])
    b.face('wall', point(i,0), top, point(i+1,height), point(i+1,0))
    if (i >= 17 && i <= 27 && i%2 === 1) {
      for (const y of [1.05, 4.85]) {
        const window = (bottom: number, end: number, d: number, bar: boolean) => {
          // 在已分段的墙面内部插值，避免窄窗边缘沉入三角面。
          const edge = (v: number, t: number) => point(i,v,d).lerp(point(i+1,v,d),t)
          b.face(bar ? 'stone' : 'darkGlass', edge(bottom,0.17), edge(end,0.17), edge(end,0.83), edge(bottom,0.83))
        }
        window(y, y+2.62, 0.095, false)
        window(y+1.25, y+1.34, 0.13, true)
      }
    }
    // 007、008：靠外廊的一端有短窗带，朝广场的其余部分保留实墙。
    if (i >= 36) {
      const low = height - 1.98, high = height - 0.42
      b.face('darkGlass', point(i,low,0.04), point(i,high,0.04),
        point(i+1,high,0.04), point(i+1,low,0.04))
      for (const t of [0, 0.5]) {
        const post = point(i,high,0.08).lerp(point(i+1,high,0.08), t)
        b.box('metal', post.x, (low+high)/2, post.z, 0.09, high-low, 0.09)
      }
    }
    const p = point(i,height), q = point(i+1,height)
    b.panel('trim', p.x,p.z,q.x,q.z,height-0.04,height+0.35,0.23)
  }
  b.slab('roof', plan, height-0.18, height)
  b.cylinder('stone',x,height+0.12,z,3.7,3.7,0.25,32)
}

export function entrance(b: ModelBuilder) {
  arcade(b)
  steps(b)
  pool(b)
  drum(b)
}
