import { Vector3 } from 'three'
import { yardY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'
import { teachingBPath, teachingEastAnnex, type Wing } from './teachingLayout'

const [north, middle, south] = teachingBPath
const end = middle.length
const half = end / 2
const land = 2.7

// 折角的外墙沿两段的角平分线接合。内侧退让，让两端的连廊直接通往外廊。
function footprint(roof: boolean): PlanPoint[] {
  const a = middle.yaw - north.yaw, c = south.yaw - middle.yaw
  const recess = roof ? -10 : -6.65
  const k = roof ? 10.16 : 10
  const outerDepth = (angle: number) => -k / Math.cos(angle) - land * Math.tan(angle)
  return [
    north.point(0, k), middle.point(-k * Math.tan(a / 2), k),
    middle.point(end + k * Math.tan(c / 2), k), south.point(south.length, k),
    south.point(south.length, -k), middle.point(end + land, outerDepth(c)),
    middle.point(end + land, recess), middle.point(-land, recess),
    middle.point(-land, outerDepth(a)), north.point(0, -k),
  ]
}

export function teachingB(b: ModelBuilder) {
  const tile = b.pixel ? 'porcelain' : 'wall'
  const red = b.pixel ? 'officeBrick' : 'stone'
  const frame = b.pixel ? 'alloy' : 'trim'
  const box = (w: Wing, f: Finish, u: number, h: number, d: number,
    width: number, height: number, depth: number) => {
    const [x, z] = w.point(u, d)
    b.box(f, x, yardY + h, z, width, height, depth, w.yaw)
  }

  // 窗面和细窗梃用单面片，窗台与分隔各开间的白砖立柱保留厚度。
  function pane(w: Wing, f: Finish, u: number, h: number, d: number, width: number, height: number) {
    const [x1,z1] = w.point(u - Math.sign(d) * width / 2, d)
    const [x2,z2] = w.point(u + Math.sign(d) * width / 2, d)
    const y = yardY + h - height / 2
    b.face(f, new Vector3(x1,y,z1), new Vector3(x2,y,z2),
      new Vector3(x2,y+height,z2), new Vector3(x1,y+height,z1))
  }

  b.slab(tile, footprint(false), yardY - 0.15, yardY + 11.83)
  const roof = footprint(true)
  b.slab('roof', roof, yardY + 11.8, yardY + 12)
  for (let j = 0; j < roof.length; j++) {
    if (j === 6) continue // 内院一侧分段压顶，中央是弧形挑檐
    b.panel(tile, ...roof[j], ...roof[(j+1) % roof.length], yardY + 11.7, yardY + 12.51, 0.24)
  }

  // 实拍 B12–19。二层窗下横贯红砖腰线，阳角换成带小窗和凹槽的楼梯间。
  function classrooms(w: Wing, side: number, start: number, stop: number, count: number) {
    const pitch = (stop-start)/count
    box(w, red, (start+stop)/2, 4.15, side*10.04, stop-start, 1.08, 0.14)
    box(w, 'stone', (start+stop)/2, 0.25, side*10.03, stop-start, 0.5, 0.12)
    for (let i = 0; i <= count; i++) {
      const u = start + pitch*i
      box(w, tile, u, 5.96, side*10.11, 0.72, 11.92, 0.42)
      if (i === count) break
      const x = u + pitch/2, width = pitch - 1
      for (let level = 0; level < 3; level++) {
        const y = level*4 + 2.2
        pane(w, 'glass', x, y, side*10.07, width, 2.45)
        pane(w, frame, x, y+0.52, side*10.109, width, 0.09)
        pane(w, frame, x-0.27, y, side*10.13, 0.1, 2.45)
        box(w, 'stone', x, y-1.28, side*10.13, width+0.1, 0.13, 0.32)
        if ((i*2+level)%5 === 0) {
          box(w, frame, u, y-1.13, side*10.48, 0.88, 0.55, 0.45)
          pane(w, 'louver', u, y-1.13, side*10.72, 0.64, 0.41)
        }
      }
    }
  }
  classrooms(north, -1, 5.6, north.length-6, 8)
  classrooms(south, -1, 6, south.length-1.9, 10)
  classrooms(north, 1, 8.3, north.length-1.9, 9)
  classrooms(south, 1, 2, south.length-8.3, 9)
  classrooms(middle, 1, 4.3, end-4.3, 11)
  for (const s of [-1,1]) {
    const x = s < 0 ? 0 : end
    box(middle, red, x-s*1.25, 5.93, 10.06, 5.3, 11.86, 0.18)
    box(middle, tile, x-s*0.48, 5.95, 10.19, 0.46, 11.9, 0.4)
    for (const y of [2,6,10]) {
      pane(middle, 'darkGlass', x-s*2.18, y, 10.19, 1.65, 1.24)
      box(middle, tile, x+s*1.91, y+0.54, 10.23, 3.52, 0.51, 0.3)
    }
  }

  // B05、B07。西北端保留小方孔、出挑阳台和内巷门。
  box(north, red, 2.7, 5.96, -10.08, 5.35, 11.92, 0.19)
  for (const h of [0,4,8]) {
    box(north, 'shadow', -0.042, h+1.65, -5.6, 0.1, 2.9, 2.68)
    box(north, 'glass', -0.091, h+1.59, -5.6, 0.06, 2.77, 2.42)
    for (const d of [2.1,4.7,7.3]) box(north, 'shadow', -0.04, h+2.9, d, 0.1, 0.48, 0.48)
    box(north, tile, 2.64, h+0.67, -10.2, 5.16, 0.63, 0.22)
    pane(north, 'darkGlass', 2.16, h+2.69, -10.21, 3.8, 0.68)
    box(north, tile, -0.65, h+3.89, -5.6, 1.35, 0.22, 3.14)
    box(north, red, -1.24, h+4.42, -5.6, 0.22, 1.14, 3.22)
    for (const d of [-7.11,-4.09]) {
      box(north, 'metal', -0.59, h+4.94, d, 1.2, 0.09, 0.09)
      for (const q of [0.3,0.64,0.98]) box(north, 'metal', -q, h+4.45, d, 0.055, 0.91, 0.055)
    }
  }
  const inner=2.76
  box(north, 'shadow', inner, 1.68, -10.23, 3.76, 3.36, 0.18)
  box(north, 'darkGlass', inner, 1.45, -10.35, 2.48, 2.8, 0.14)
  box(north, frame, inner, 1.45, -10.45, 0.08, 2.8, 0.12)
  box(north, red, inner, 3.77, -10.58, 5.33, 0.84, 1.24)
  for(const j of [-1,1])box(north,tile,inner+1.98*j,1.68,-10.58,0.32,3.36,1.13)
  box(north, 'stone', inner, 0.08, -10.86, 3.7, 0.16, 1.56)

  // B22–24。朝外路的通高玻璃入口与东端楼梯间分开。
  for (const [w, entry] of [[north, 5], [south, south.length-5]] as const) {
    pane(w, 'darkGlass', entry, 6, 10.08, 5.52, 11.38)
    for (const x of [-2,-1,0,1,2]) box(w, frame, entry+x*1.38, 6, 10.13, 0.12, 11.46, 0.18)
    for (let j = 1; j <= 5; j++) box(w, frame, entry, j*1.9+0.3, 10.14, 5.56, 0.11, 0.2)
    box(w, tile, entry, 3.65, 10.91, 5.65, 0.25, 1.95)
    box(w, 'stone', entry, 0.15, 10.88, 5.36, 0.3, 1.84)
    box(w, 'stone', entry, 0.075, 12.03, 5.4, 0.15, 0.5)
  }

  // A30、A36–37、B25–27。东端只在山墙中段伸出，门洞向北，露台向东。
  function eastStair() {
    const { start, end: tip, north: front, south: back, door } = teachingEastAnnex
    const width = tip-start, depth = back-front, cx = (tip+start)/2, cz = (front+back)/2
    const recess = 2.16, opening = 3.4, lintel = 3.48, trim = tip-2.3
    const left = door-opening/2, right = door+opening/2
    // 首层门厅内退，北面的红砖过梁与玻璃砖窗留在外墙线上。
    box(south, tile, cx, 5.9, cz+recess/2, width, 11.9, depth-recess)
    box(south, tile, cx, (11.85+lintel)/2, front+recess/2, width, 11.85-lintel, recess)
    for (const [lo,hi] of [[start,left],[right,tip]]) {
      box(south, tile, (lo+hi)/2, lintel/2, front+recess/2, hi-lo, lintel, recess)
    }
    box(south, 'roof', cx, 11.92, cz, width, 0.16, depth)
    for (const d of [front+0.1,back-0.1]) box(south, tile, cx, 12.16, d, width, 0.4, 0.2)
    box(south, tile, tip-0.1, 12.16, cz, 0.2, 0.4, depth-0.4)
    box(south, red, (trim+start)/2, (12.42+lintel)/2, front-0.1, trim-start, 12.42-lintel, 0.26)
    for (const [lo,hi] of [[start,left],[right,trim]]) {
      box(south, red, (lo+hi)/2, lintel/2, front-0.1, hi-lo, lintel, 0.26)
    }
    for (const h of [0,4,8]) {
      const strip = tip-1.35
      pane(south, 'shadow', strip, h+2.1, front-0.035, 1.75, 3.04)
      pane(south, b.pixel?'metroGlass':'glass', strip, h+2.1, front-0.064, 1.63, 2.91)
      for (let i=-2;i<=2;i++) pane(south, frame, strip+i*0.29, h+2.1, front-0.09, 0.048, 2.91)
      for (let i=-4;i<=4;i++) pane(south, frame, strip, h+2.1+i*0.31, front-0.10, 1.63, 0.05)
      if (h) {
        pane(south, 'darkGlass', door-0.44, h+2.62, front-0.27, 3.85, 0.72)
        for (const i of [-1,0,1]) pane(south, frame, door-0.44+i*0.95, h+2.62, front-0.3, 0.085, 0.72)
        box(south, red, door-0.44, h+3.1, front-0.29, 4.1, 0.24, 0.33)
      }

      const d = back-2.27, deck = h+3.47
      box(south, frame, tip+0.04, h+1.97, d, 0.1, 2.93, 2.35)
      box(south, 'glass', tip+0.1, h+1.97, d, 0.065, 2.7, 2.14)
      box(south, frame, tip+0.15, h+1.97, d, 0.075, 2.72, 0.09)
      box(south, frame, tip+0.15, h+2.47, d, 0.075, 0.09, 2.14)
      box(south, tile, tip+0.69, deck-0.12, d, 1.4, 0.24, 3.13)
      box(south, red, tip+1.39, deck+0.34, d, 0.23, 1.22, 3.24)
      for (const z of [d-1.5,d+1.5]) {
        for (const y of [0.18,0.45,0.72,0.96]) box(south, 'metal', tip+0.66, deck+y, z, 1.34, 0.056, 0.065)
        box(south, 'metal', tip+0.82, deck+0.48, z, 0.065, 0.96, 0.065)
      }
    }
    const inside = front+recess
    pane(south, 'shadow', door, 1.84, inside-0.055, opening, 3.28)
    pane(south, 'darkGlass', door, 1.75, inside-0.095, 2.78, 2.75)
    for (const x of [door-1.4,door,door+1.4]) box(south, frame, x, 1.75, inside-0.14, 0.09, 2.78, 0.08)
    box(south, 'stone', door, 0.18, front+0.55, opening, 0.4, 3.3)
    box(south, 'stone', door, 0.11, front-1.33, opening, 0.25, 0.48)
    // 墙边售货柜和转角横幅，台阶正前方留空。
    const cabinet = right+0.76
    box(south, frame, cabinet, 1.13, front-0.71, 1.19, 2.03, 0.9)
    pane(south, 'darkGlass', cabinet, 1.23, front-1.19, 1, 1.57)
    for (const h of [0.81,1.25,1.69]) pane(south, frame, cabinet, h, front-1.22, 0.99, 0.065)
    pane(south, 'sign', cabinet, 2.05, front-1.24, 1.03, 0.16)
    if (b.pixel) {
      const bottles = ['cafeRed','letterWhite','enamel','sign'] as const
      for (let row=0;row<3;row++) for (let col=0;col<5;col++) {
        pane(south, bottles[(col+row)%4], cabinet+(col-2)*0.18, 0.96+0.44*row, front-1.21, 0.11, 0.22)
      }
    }
    box(south, b.pixel?'cafeRed':'sign', start+0.05, 1.88, front-4, 0.12, 0.68, 6.62)
    box(south, frame, start+0.12, 1.88, front-1.42, 0.12, 0.93, 1.46)
    box(south, 'sign', start+0.21, 1.88, front-1.42, 0.08, 0.79, 1.32)
    box(south, tile, start+0.38, 1.05, front-2.44, 0.18, 1.88, 0.9)
    for (const h of [2.9,6.9,10.9]) {
      for (const d of [back+1.4,back+3.2]) box(south, 'shadow', start+0.04, h, d, 0.1, 0.48, 0.48)
    }
  }
  eastStair()

  // A46–52。从内院看中段为三层开敞外廊，二层红栏板，上层及檐口为白色。
  const arc = (offset: number) => Array.from({length: 13}, (_, i) => {
    const angle = (i-6) * 0.14, r = 6 + offset
    return middle.point(half + r*Math.sin(angle), -6 - r*Math.cos(angle))
  })
  const floor = [middle.point(-land,-6.58), middle.point(-land,-10), ...arc(0),
    middle.point(end+land,-10), middle.point(end+land,-6.58)]
  b.slab('paving', floor, yardY-0.11, yardY+0.037)
  for (const h of [0,4,8]) {
    if (h) b.slab(tile, floor, yardY+h-0.25, yardY+h)
    for (let i = 0; i < 17; i++) {
      const x = half + (i-8)*3.1
      const door = i%4 === 0
      const height = door ? 2.8 : 1.45
      pane(middle, door ? 'darkGlass' : 'glass', x, h+2.85-height/2, -6.72, 1.97, height)
      pane(middle, frame, x, h+2.85-height/2, -6.76, 0.08, height)
      pane(middle, frame, x, h+2.31, -6.79, 1.97, 0.08)
    }
  }
  b.slab('roof', [...arc(0),middle.point(half+4.4,-9.92),middle.point(half-4.4,-9.92)],
    yardY+11.77, yardY+12.01)
  for (const h of [4,8,12]) {
    b.slab(h===4 ? red : tile, [...arc(0.11), ...arc(-0.12).reverse()],
      yardY+h-0.27, yardY+h+(h===12 ? 0.54 : 1.03))
  }
  for (const s of [-1,1]) {
    for (let i = 0; i <= 3; i++) {
      const x = half + s*(4.5+i*6)
      box(middle, tile, x, 6.12, -10.11, 0.57, 12.24, 0.66)
      if (i === 3) continue
      for (const h of [0,4,8,12]) {
        const height = h===12 ? 0.85 : 1.29
        box(middle, h===4 ? red : tile, x+s*3, h+height/2-0.23, -10.12, 5.27, height, 0.31)
        box(middle, 'stone', x+s*3, h+height-0.21, -10.12, 5.4, 0.1, 0.39)
      }
    }
  }
}
