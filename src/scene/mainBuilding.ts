import { facade, main, westStair } from './layout'
import type { ModelBuilder } from './model'

const { west, east, front, back, height, landing } = main
const { bay, towerWest, towerEast, curtainWest } = facade
const sill = landing + 3.6
const grille = height - 5.5
const upperWindow = grille + 1.94

export function mainBuilding(b: ModelBuilder) {
  // 北面留出幕墙和门框的进深。南、东两面没有完整实拍，先封闭体块。
  const center = (west + east) / 2
  const depth = back - front
  b.box('wall', center, (height - 1) / 2, back - (depth - 0.6) / 2,
    east - west, height - 1, depth - 0.6)
  b.box('stone', center, 0.32, back - depth / 2 + 0.3, east - west + 0.14, 0.64, depth - 0.4)
  b.box('wall', (west + curtainWest) / 2, height / 2 - 0.5, front + 0.3,
    curtainWest - west, height - 1, 0.6)
  b.box('wall', (curtainWest + towerWest) / 2, landing / 2, front + 0.3,
    towerWest - curtainWest, landing, 0.6)

  eastTower(b)
  entrance(b)
  curvedFront(b)
  westSide(b)
  roof(b)
}

function eastTower(b: ModelBuilder) {
  const x = (towerWest + towerEast) / 2
  const width = towerEast - towerWest
  const z = facade.towerFront
  const top = height + 4
  // 塔顶高出通长檐口，正面留一扇深窗，底部接入口平台。
  b.box('wall', x, top / 2, z + 4.8, width, top, 9.6)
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

  // 平台底下仍有一层，柱列和廊板由场地模块构建。
  for (let mid = towerWest - bay / 2; mid > west; mid -= bay) {
    b.box('darkGlass', mid, 1.94, z - 0.08, 4.65, 2.72, 0.22)
    b.box('metal', mid, 1.94, z - 0.23, 0.14, 2.72, 0.15)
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
  const span = (curtainWest - west) / 4
  for (let i = 0; i < 4; i++) {
    const x = curtainWest - (i + 0.5) * span
    b.box('glass', x, upperWindow, z - 0.07, span - 1.8, 2.62, 0.21)
    b.box('metal', x, upperWindow, z - 0.22, 0.13, 2.62, 0.14)
    b.box('stone', x, upperWindow - 1.32, z - 0.23, span - 1.6, 0.19, 0.56)
    b.box('stone', x - span / 2, height - 1.38, z - 1.23, 0.44, 0.82, 3.01)
  }
}

function westSide(b: ModelBuilder) {
  // 010、011：西南角大块实墙，跨层窗与侧阶沿西侧道路展开。
  const x = west
  for (const z of [front + 8, back - 14, back - 8]) {
    b.box('glass', x - 0.11, 10.42, z, 0.28, 12.42, 5.68)
    for (const frame of [-1.88, 0, 1.88]) {
      b.box('metal', x - 0.34, 10.42, z + frame, 0.10, 12.42, 0.10)
    }
    for (const y of [5.23, 9.5, 13.77]) {
      b.box('darkGlass', x - 0.27, y, z, 0.15, 1.05, 5.68)
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = back - 7.26 - i * 6.12
    b.box('glass', x - 0.09, upperWindow, z, 0.22, 2.5, 5.35)
    b.box('stone', x - 0.22, upperWindow - 1.25, z, 0.56, 0.19, 5.56)
    b.box('stone', x - 1.03, height - 1.38, z, 2.3, 0.82, 0.41)
  }
  b.box('stone', x - 0.26, grille - 0.16, (front + back) / 2, 0.65, 0.36, back - front - 8)

  const { topZ: upper, width } = westStair
  const steps = 23
  const tread = 0.35
  const lower = upper + steps * tread
  b.box('darkGlass', x - 0.09, landing + 1.61, upper - 2.6, 0.22, 3.22, 4.8)
  for (let i = 0; i < steps; i++) {
    const h = landing * (steps - i) / steps
    const z = upper + (i + 0.5) * tread
    b.box('stone', x - width / 2, h / 2, z, width - 0.88, h, tread)
  }
  for (const edge of [x - 0.22, x - width + 0.22]) {
    b.extrude('wall', [
      [upper, 0], [upper, landing + 0.82], [lower, 0.82], [lower, 0],
    ], edge - 0.22, edge + 0.22, 'x')
    b.extrude('trim', [
      [upper, landing + 0.82], [upper, landing + 0.96], [lower, 0.96], [lower, 0.82],
    ], edge - 0.25, edge + 0.25, 'x')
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
