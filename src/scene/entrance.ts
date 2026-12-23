import { Vector3 } from 'three'
import type { ModelBuilder } from './model'
import { facade, main, plaza, westStair, wingJoint, wingTip } from './layout'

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
  const left = main.west - westStair.width
  const z = plaza.landingFront
  const right = wingJoint.x + (wingTip.x-wingJoint.x)*(wingJoint.z-z)/(wingJoint.z-wingTip.z)
  const h = main.landing
  const bottom = h-0.58
  const end = westStair.topZ
  // 一块 L 形楼板从正面绕过西北角，直达西侧楼梯的顶级。
  b.slab('stone', [
    [left,z], [right,z], [wingJoint.x,wingJoint.z], [26,21], [main.east,21],
    [main.east,main.front+0.7], [main.west,main.front+0.7],
    [main.west,end], [left,end],
  ], bottom, h)
  for (let x = facade.towerWest + facade.bay; x >= main.west; x -= facade.bay)
    b.box('wall', x, bottom/2, z+0.86, 0.82, bottom, 0.92)
  b.box('wall',right-1.54,bottom/2,z+0.86,0.88,bottom,0.92)
  b.box('stone', (left+right)/2,bottom-0.16,z+0.86,right-left,0.34,0.72)
  for (const pos of [15,21,27,33,39,48,51]) {
    b.box('wall', left+0.86, bottom/2, pos, 0.92, bottom, 0.82)
    b.box('stone',left+3.1,bottom-0.14,pos,5.95,0.31,0.68)
  }
  b.box('stone',left+0.86,bottom-0.16,(main.front+end)/2,0.84,0.32,end-main.front)
  // 馆 006、007：沿廊地面比西北转角略高。保留通去西侧的开口。
  b.box('paving',left+3.25,0.14,31.97,6.55,0.28,40.06)
  b.box('stone',left+3.25,0.07,11.74,6.55,0.14,0.4)
  b.box('stone',left-0.23,0.068,31.97,0.4,0.136,40.06)
  b.box('paving',main.west+3.15,0.14,43.5,3.7,0.28,7)
  // 馆 008、009：门头紧挨西北圆墙，止于第一跨的南柱前。
  const signStart = main.front + 0.44
  const signLength = 8.27
  const signZ = signStart+signLength/2
  b.box('sign',left-0.08,h-0.16,signZ,0.25,1.23,signLength)
  b.box('trim',left-0.14,h+0.46,signZ,0.28,0.09,signLength+0.1)
  if (b.pixel) {
    for (let i=0;i<9;i++) {
      b.box('trim',left-0.22,h-0.23,signStart+0.64+i*0.66,0.08,i%4 ? 0.34 : 0.42,0.4)
    }
    b.box('trim',left-0.225,h-0.16,signStart+7.55,0.08,1.22,1.44)
    b.box('sign',left-0.27,h-0.29,signStart+7.61,0.045,0.15,0.91)
    b.box('grille',left-0.27,h-0.05,signStart+7.61,0.045,0.16,0.44)
  }
  for (const pos of [21,27,33]) {
    b.box('metal',left-0.68,1.37,pos,0.17,1.72,3.71)
    b.box('sign',left-0.79,1.37,pos,0.09,1.49,3.48)
    for (const dz of [-1.53,1.53]) b.box('metal',left-0.68,0.38,pos+dz,0.12,0.76,0.12)
    b.box('trim',left-0.82,2.31,pos,0.61,0.16,3.9)
    if (b.pixel) {
      b.box('wall',left-0.85,1.29,pos,0.075,1.16,3.21)
      for (let i=0;i<4;i++) {
        const dz = pos-1.16+i*0.77
        b.box(i%2 ? 'grille' : 'sign',left-0.91,1.52,dz,0.06,0.38,0.62)
        for (const y of [0.97,1.15]) b.box('stone',left-0.91,y,dz,0.06,0.094,0.64)
      }
    }
  }
  gallery(b, left, bottom)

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

// 馆 006–009：廊内石阶、绿植吊顶与靠墙的矮凳给转角留出一条视线。
function gallery(b: ModelBuilder, left: number, bottom: number) {
  // 西北转角小墙上的色带和立柱画框，保持廊下的贯通空间。
  b.panel('sign',-51.83,9.87,-54.2,12.24,1.03,1.32,0.12)
  for (const x of [-36,-30,-24]) {
    b.box('stone',x,0.22,11.98,4.43,0.44,0.94)
    b.box('deck',x,0.48,11.98,4.54,0.1,1)
  }
  for (let i=0; i<4; i++) {
    const z = 17.96+i*6
    b.box('stone',left+5.84,0.47,z,0.95,0.39,4.55)
    b.box('leaf',left+5.84,0.86,z,0.86,0.52,4.39)
    b.box('deck',left+1.8,0.76,z,0.54,0.12,2.48)
    b.box('deck',left+1.53,1.11,z,0.09,0.68,2.48)
    for (const dz of [-0.93,0.93]) b.box('metal',left+1.8,0.49,z+dz,0.31,0.45,0.15)
    if (!b.pixel) continue
    for (let j=0; j<4; j++) {
      const v = z-2.1+1.4*j
      b.box('metal',left+2.78,bottom-0.22,v,4,0.072,0.075)
      for (let k=0;k<7;k++) {
        const h = 0.13 + ((k*31+j*13+i*7)%5)*0.045
        b.box((k+j)%3 ? 'leaf' : 'foliage', left+1.2+k*0.5,bottom-0.21-h/2,v,h*2,h,0.32)
      }
    }
    b.box('lamp',left+3.57,bottom-0.05,z,0.26,0.12,1.15)
    b.box('grille',left+0.86,1.94,z+2.6,0.64,0.79,0.09)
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
