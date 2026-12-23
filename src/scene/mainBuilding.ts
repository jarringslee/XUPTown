import { facade, main, westStair } from './layout'
import type { ModelBuilder } from './model'
import { southFacade } from './southFacade'

const { west, east, front, back, height, landing } = main
const { bay, towerWest, towerEast, curtainWest } = facade
const sill = landing + 3.6
const grille = height - 5.5
const upperWindow = grille + 1.94

export function mainBuilding(b: ModelBuilder) {
  // 楼上沿用原轮廓，首层西墙后退；大厅门洞再向里退一段。
  const center = (west + east) / 2
  const depth = back - front
  const beam = landing - 0.58
  b.box('wall', center, (height - 1 + beam)/2, back - (depth - 0.6)/2,
    east-west, height-1-beam, depth-0.6)
  b.slab('wall', [
    [west+1.36,front+0.7], [east,front+0.7], [east,back], [west,back],
    [west,westStair.topZ], [west+1.36,westStair.topZ],
    [west+1.36,47], [west+5,47], [west+5,40], [west+1.36,40],
  ],0,beam)
  b.box('wall', (west+curtainWest)/2, (height-1+beam)/2, front+0.3,
    curtainWest-west, height-1-beam, 0.6)
  b.box('wall', (curtainWest+towerWest)/2, (beam+landing)/2, front+0.3,
    towerWest-curtainWest, landing-beam, 0.6)

  eastTower(b)
  entrance(b)
  curvedFront(b)
  westSide(b)
  southFacade(b)
  roof(b)
}

function eastTower(b: ModelBuilder) {
  const x = (towerWest + towerEast) / 2
  const width = towerEast - towerWest
  const z = facade.towerFront
  const top = height + 4
  // 塔顶高出通长檐口，正面留一扇深窗，底部接入口平台。
  b.box('wall', x, (top + landing)/2, z + 4.8, width, top-landing, 9.6)
  b.box('wall', x, landing/2, z+6.6, width, landing, 6)
  b.box('darkGlass', x+1, 1.48, z+3.52, 3.8, 2.96, 0.18)
  b.box('stone', x, top + 0.12, z + 4.8, width + 0.12, 0.24, 9.72)
  b.box('roof', x, top + 0.26, z + 4.8, width - 0.6, 0.05, 9)
  b.box('shadow', x, top - 2.15, z - 0.06, 3.45, 1.82, 0.15)
  b.box('glass', x, top - 2.3, z - 0.16, 3.18, 1.26, 0.09)
  b.box('trim', x, top - 3.03, z - 0.17, 3.52, 0.18, 0.4)
  b.box('metal', x, top - 2.28, z - 0.23, 0.12, 1.28, 0.1)
  b.box('darkGlass', x, landing + 1.47, z - 0.08, width - 0.2, 2.94, 0.18)
  b.box('stone', x, landing + 3, z - 0.15, width, 0.15, 0.36)
}

function entrance(b: ModelBuilder) {
  const w = towerWest - curtainWest
  const z = front
  const middle = (sill + grille) / 2
  const glassHeight = grille - sill

  // 001、004：三组门退在柱后。四根门柱向上延续为幕墙主框。
  b.box('darkGlass', 0, (landing + sill) / 2, z + 0.5, w, sill - landing, 0.26)
  for (const door of [-bay, 0, bay]) {
    b.box(b.pixel ? 'darkGlass' : 'glass', door, landing + 1.22, z + 0.29, 4.8, 2.44, 0.2)
    for (let j = -2; j <= 2; j++) {
      b.box('metal', door + j * 1.2, landing + 1.22, z + 0.15, 0.11, 2.44, 0.12)
    }
    if (b.pixel) {
      // 门框的高光和把手在斜视时仍要有厚度。
      for (const side of [-1, 1]) {
        b.box('trim', door + side * 0.18, landing + 1.16, z, 0.08, 0.87, 0.11)
      }
      b.box('frame', door, landing + 1.96, z + 0.11, 4.88, 0.12, 0.16)
    }
    b.box('trim', door, landing + 2.5, z + 0.22, 5.5, 0.13, 0.34)
  }
  b.box('trim', 0, sill - 0.11, z - 0.02, w, 0.22, 1.34)
  b.box('metal', 0, sill - 0.27, z - 0.88, bay + 0.8, 0.42, 2)

  b.box('glass', 0, middle, z + 0.19, w, glassHeight, 0.9)
  for (const y of [sill + 0.66, sill + 5.25]) {
    b.box(b.pixel ? 'spandrel' : 'darkGlass', 0, y, z - 0.31, w, 0.93, 0.15)
  }
  for (const y of [sill + 1.2, sill + 3, sill + 4.72, sill + 5.78, sill + 7.4]) {
    b.box(b.pixel ? 'frame' : 'stone', 0, y, z - 0.39, w, 0.09, 0.17)
  }
  b.box('shadow', 0, grille - 0.46, z - 0.33, w, 0.92, 0.18)
  const upperHeight = height - 1 - grille
  b.box('darkGlass', 0, grille + upperHeight / 2, z + 0.24, w, upperHeight, 0.79)

  // 五个开间各分六格，细框贴玻璃，格架与挑檐单独出挑。
  for (let i = 0; i <= 5; i++) {
    const post = towerWest - i * bay
    b.box('wall', post, (landing + sill) / 2, z + 0.1, 0.68, sill - landing, 1.04)
    b.box('metal', post, middle, z - 0.43, 0.23, glassHeight, 0.25)
    b.box('wall', post, grille + upperHeight / 2, z - 0.18, 0.52, upperHeight, 0.86)
    b.box('stone', post, height - 1.38, z - 1.23, 0.46, 0.82, 3.01)
    if (i === 5) break
    b.box('glass', post - bay / 2, upperWindow, z - 0.22, bay - 0.52, 2.35, 0.16)
    for (let j = 1; j < 6; j++) {
      const x = post - j * bay / 6
      b.box(b.pixel ? 'frame' : 'roof', x, middle, z - 0.38, 0.066, glassHeight - 0.12, 0.095)
      b.box('metal', x, upperWindow, z - 0.34, 0.07, 2.35, 0.12)
    }
    for (let j = 0; j < 4; j++) {
      b.box('stone', post - j * bay / 4, grille, z - 1.42, 0.24, 0.34, 3.16)
    }
  }
  b.box('stone', curtainWest, grille, z - 1.42, 0.24, 0.34, 3.16)
  b.box('trim', 0, grille + 0.08, z - 2.99, w + 1.2, 0.46, 0.37)

  // 馆 004、005：栏板后是一排窄窗，台阶两侧有门洞，柱间可看到退墙。
  for (let mid = towerWest - bay/2; mid >= west+3; mid -= bay) {
    const door = mid === -18 || mid === -42 || mid === 12
    if (door) {
      b.box('darkGlass',mid,1.48,z+0.61,4.6,2.96,0.2)
      for (const dx of [-1,0,1]) b.box('metal', mid+dx,1.4,z+0.44,0.1,2.8,0.14)
      b.box('stone',mid,2.96,z+0.38,5.12,0.2,0.65)
    } else {
      for (const dx of [-1.68,0,1.68]) {
        b.box('darkGlass',mid+dx,1.88,z+0.63,1.1,1.94,0.18)
        b.box('trim',mid+dx,2.35,z+0.47,1.12,0.078,0.15)
      }
      b.box('stone',mid,0.77,z+0.44,4.84,0.15,0.57)
    }
  }
}

function curvedFront(b: ModelBuilder) {
  const z = front
  const start = curtainWest + 0.45 * bay
  const end = start - 2.5 * bay
  const bottom = sill + 0.22
  const top = grille - 1.42

  // 003、007：凸窗悬在平台上方。相邻折面、腰线、底托共用同一条弧。
  const arc: [number, number][] = []
  const segments = 12
  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    arc.push([start + u * (end - start), z - 0.9 - 1.65 * 4 * u * (1 - u)])
  }
  const outline: [number, number][] = [...arc, [end, z + 0.1], [start, z + 0.1]]
  b.slab('stone', outline, bottom - 0.47, bottom)
  b.slab('glass', outline, bottom, top)
  b.slab('metal', outline, top, top + 0.15)
  for (let i = 0; i < segments; i++) {
    const [x1, z1] = arc[i]
    const [x2, z2] = arc[i + 1]
    for (let row = 1; row < 5; row++) {
      const y = bottom + row * (top - bottom) / 5
      b.panel(b.pixel ? 'frame' : 'stone', x1, z1, x2, z2, y - 0.052, y + 0.052, 0.18)
    }
    if (i > 0) b.box('metal', x1, (bottom + top) / 2, z1, 0.1, top - bottom, 0.13)
  }

  // 弧窗背后的深色凹段止于挑条中部，留出西端的连续实墙。
  const recessEnd = end - 3.2
  b.box('darkGlass', (curtainWest + recessEnd) / 2, (landing + grille) / 2, z - 0.09,
    curtainWest - recessEnd, grille - landing, 0.22)
  for (let x = curtainWest - bay; x > recessEnd; x -= bay) {
    b.box('wall', x, (landing + bottom) / 2, z - 0.42, 1.16, bottom - landing, 1.05)
  }
  for (const y of [bottom + 1.1, bottom + 2.1, top - 1.95, top - 0.95]) {
    b.box('stone', end - 2.76, y, z - 0.49, 5.74, 0.2, 1.04)
  }
  // 西段顶层按馆 005 分为两组窄窗及一组宽窗。
  for (const [x,span] of [[-20,7.6],[-29.1,7.3],[-41.5,12.65]]) {
    b.box('glass', x, upperWindow, z - 0.07, span, 2.62, 0.21)
    for (let u=1;u<span;u+=1.26) b.box('metal', x-span/2+u, upperWindow, z-0.22, 0.095,2.62,0.14)
    b.box('stone', x, upperWindow-1.32, z-0.23, span+0.2,0.19,0.56)
    b.box('stone', x-span/2-0.5, height-1.38,z-1.23,0.44,0.82,3.01)
  }
}

function westSide(b: ModelBuilder) {
  // 010、011：西南角大块实墙，跨层窗与侧阶沿西侧道路展开。
  const x = west
  for (const z of [front+8, front+14, front+20, back-20, back-14, back-8]) {
    b.box('glass', x - 0.11, 10.42, z, 0.28, 12.42, 5.68)
    for (const frame of [-1.88, 0, 1.88]) {
      b.box('metal', x - 0.34, 10.42, z + frame, 0.10, 12.42, 0.10)
    }
    for (const y of [5.23, 9.5, 13.77]) {
      b.box(b.pixel ? 'spandrel' : 'darkGlass', x-0.27, y, z, 0.15, 0.83, 5.68)
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = back - 7.26 - i * 6.12
    b.box('glass', x - 0.09, upperWindow, z, 0.22, 2.5, 5.35)
    b.box('stone', x - 0.22, upperWindow - 1.25, z, 0.56, 0.19, 5.56)
    b.box('stone', x - 1.03, height - 1.38, z, 2.3, 0.82, 0.41)
  }
  b.box('stone', x - 0.26, grille - 0.16, (front + back) / 2, 0.65, 0.36, back - front - 8)

  // 馆 011–013：竖缝墙和大屏的外框，南侧留出侧梯的窗口。
  for (let i = 0; i < 5; i++) {
    for (const y of [8.14,12.83]) b.box('darkGlass', x-0.06,y,36.45+i*1.05,0.2,3.91,0.29)
  }
  b.box('glass', x-0.09,10.6,44.65,0.27,11.9,5.83)
  b.box('trim', x-0.46,10.79,44.65,0.65,5.49,5.71)
  b.box('shadow', x-0.82,10.79,44.65,0.12,4.92,5.23)
  b.box('stone', x-0.63,7.95,44.65,1.04,0.25,5.84)
  for (const z of [17,22,27,32,37,49.5]) {
    b.box('darkGlass',x+1.27,1.81,z,0.24,2.02,3.74)
    for (const dz of [-0.68,0.68]) b.box('trim',x+1.11,1.81,z+dz,0.14,2.04,0.1)
    b.box('stone',x+1.08,0.79,z,0.44,0.16,4)
  }
  b.box('darkGlass',x+4.88,1.64,43.5,0.28,3.28,6.95)
  b.box('stone',x+3.17,3.55,43.5,3.68,0.2,7)
  for (const z of [41.3,43.5,45.7]) b.box('metal',x+4.67,1.64,z,0.17,3.3,0.15)

  const { topZ: upper, width } = westStair
  b.box('darkGlass', x - 0.41, landing + 1.61, upper - 2.6, 0.22, 3.22, 4.8)
  // 西南侧梯。两跑台阶、平台、压顶和下方玻璃共用同一条侧面轮廓。
  const count = 12, tread = 0.34, run = count*tread
  const mid = upper+run, resume = mid+1.65, lower = resume+run
  const half = landing/2
  const line = (dy: number): [number,number][] => [
    [upper,landing+dy], [mid,half+dy], [resume,half+dy], [lower,dy],
  ]
  const finish = b.pixel ? 'steps' : 'stone'
  for (const [z, top] of [[upper,landing], [resume,half]]) {
    for (let i=0; i<count; i++) {
      const h = top - i*half/count
      b.box(finish, x-width/2,h/2,z+(i+0.5)*tread,width-0.88,h,tread)
    }
  }
  b.box(finish,x-width/2,half/2,(mid+resume)/2,width-0.88,half,resume-mid)
  for (const edge of [x-0.22,x-width+0.22]) {
    b.extrude('wall', [[upper,0], ...line(0.82), [lower,0]],edge-0.22,edge+0.22,'x')
    b.extrude('trim', [...line(0.82), ...line(0.96).reverse()],edge-0.25,edge+0.25,'x')
    for (const [z,y] of line(0)) {
      b.box('metal',edge,y+1.04,z,0.075,0.21,0.075)
    }
    const rail = line(1.12)
    for (let i=1; i<rail.length; i++) {
      const [z,y] = rail[i-1], [end,h] = rail[i]
      b.panel('metal',edge,z,edge,end,y,y+0.075,0.084,h-y)
    }
  }
  const apron = x-width
  const raking = (z: number) => half-0.37 + (Math.max(mid-z,0)-Math.max(z-resume,0))*half/run
  const start = upper+0.19, end = lower-1.52
  b.extrude('glass', [
    [start,0.24], [start,raking(start)], [mid,raking(mid)], [resume,raking(resume)], [end,raking(end)], [end,0.24],
  ],apron-0.045,apron+0.05,'x')
  for (const z of [start,upper+1.5,upper+2.8,mid,resume,resume+1.25,end]) {
    const h = raking(z)-0.2
    b.box('stone',apron-0.09,0.2+h/2,z,0.12,h,0.126)
  }
}

function roof(b: ModelBuilder) {
  const x = (west + east) / 2
  const z = (front + back) / 2
  const w = east - west + 5
  const d = back - front + 5
  b.box('stone', x, height - 0.82, z - 0.35, w - 0.62, 0.44, d - 0.62)
  b.box('trim', x, height - 0.38, z - 0.35, w, 0.44, d)
  b.box('roof', x, height - 0.07, z - 0.35, w - 1.34, 0.18, d - 1.34)

  // 卫星图只看得出偏东的深色矩形和窄长亮区，天井深度及采光顶形制暂估。
  const sky = x + 6.5
  b.box('shadow', sky + 4, height + 0.08, z, 30, 0.13, 22)
  for (const side of [-1, 1]) {
    b.box('stone', sky + 4, height + 0.17, z + side * 11, 30.5, 0.34, 0.42)
    b.box('stone', sky + 4 + side * 15, height + 0.17, z, 0.42, 0.34, 21.58)
  }
  b.box('metal', sky, height + 0.43, z + 1, 6.8, 0.6, 17.8)
  b.box('glass', sky, height + 0.81, z + 1, 6.3, 0.16, 17.3)
  for (let i = -3; i <= 3; i++) {
    b.box('trim', sky, height + 0.94, z + 1 + i * 2.28, 6.42, 0.13, 0.16)
  }
}
