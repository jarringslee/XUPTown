import { archive, main } from './layout'
import type { ModelBuilder } from './model'

// 馆 014–016。西段的外凸玻璃与中段檐下格架分开，树后只延续可见的窗带。
function rearWindows(b: ModelBuilder) {
  const z = main.back
  const frame = b.pixel ? 'frame' : 'stone'
  const left = main.west + 6
  for (let i = 0; i < 8; i++) {
    const x = left + 3 + 6*i
    b.box('glass', x,18.4,z+0.11,5.18,2.46,0.22)
    b.box('metal', x,18.4,z+0.26,0.09,2.42,0.12)
    b.box('stone', x,17.14,z+0.27,5.38,0.2,0.59)
    b.box('wall', x-3,20.05,z+1,0.47,1.22,2.64)
    b.box('darkGlass', x,1.81,z+0.12,5.48,2.82,0.24)
    for (const dx of [-1.35,0,1.35]) b.box('trim', x+dx,1.81,z+0.28,0.09,2.88,0.13)
    b.box('stone', x,2.54,z+0.26,5.56,0.12,0.14)
    b.box('wall', x-3,1.95,z+0.62,0.74,3.9,1.48)
    if (i < 3) continue
    b.box('glass', x,9.86,z+0.07,5.91,12.2,0.22)
    for (const y of [4.19,8.11,12.28,15.68]) {
      b.box(b.pixel ? 'spandrel' : 'darkGlass', x,y,z+0.2,5.84,0.66,0.16)
    }
    for (const dx of [-2,-1,0,1,2]) b.box(frame, x+dx,9.84,z+0.28,0.065,12.14,0.085)
    b.box('wall', x+2.95,10,z+0.25,0.34,12.95,0.64)
    for (const dx of [-3,-1.5,0,1.5]) b.box('stone', x+dx,16.24,z+1.35,0.19,0.3,2.9)
  }
  b.box('trim', -13.5,16.32,z+2.78,33.8,0.36,0.38)
  b.box('stone', -13.5,3.57,z+0.35,33.4,0.38,0.88)
  b.box('wall', 3,1.98,z+0.61,0.78,3.96,1.48)
  // 凸窗底托与格架交接，底层在窗后留出约一米柱廊。
  const pt = (t: number, offset = 0): [number,number] =>
    [left + t*18, z + 0.78 + 4.5*t*(1-t) + offset]
  for (let i = 0; i < 12; i++) {
    const a = i/12, c = (i+1)/12
    b.slab('stone', [[pt(a)[0],z-0.1], pt(a,0.19), pt(c,0.19), [pt(c)[0],z-0.1]], 3.36,3.87)
    b.panel('glass', ...pt(a), ...pt(c), 3.87,15.71,0.25)
    for (const y of [5.65,7.8,9.81,11.78,13.78]) {
      b.panel(frame, ...pt(a,0.146), ...pt(c,0.146), y,y+0.1,0.11)
    }
    b.panel('stone', ...pt(a), ...pt(c),15.71,15.96,0.43)
    b.slab('metal', [[pt(a)[0],z-0.1], pt(a), pt(c), [pt(c)[0],z-0.1]], 15.8,15.92)
    const [x,pz] = pt(a,0.14)
    b.box('metal', x,9.8,pz,0.084,11.8,0.13)
  }
  for (const t of [0,1]) b.panel('darkGlass', pt(t)[0],z,...pt(t),3.87,15.8,0.14)
  b.box('darkGlass', left+1.8,10,z+0.14,5,11.9,0.22)
  for (const y of [6.7,8.1,11.57,13.02]) b.box('stone', left-0.4,y,z+0.43,5.3,0.21,1.05)
}

// 馆 017–020。塔、门洞和四片高窗分别有自己的墙脚，入口在凹角深处。
function archiveCorner(b: ModelBuilder) {
  const { x, width, front, entry, end } = archive
  const right = x + width
  b.box('wall', x+width/2,12.6,front-4.4,width,25.2,10.4)
  b.box('stone', x+width/2,25.28,front-4.4,width+0.24,0.22,10.63)
  b.box('darkGlass', x+3.65,15.3,front+0.84,1.26,18.1,0.18)
  for (const xx of [x+2.13,x+5.22]) b.box('wall', xx,12.4,front+1.23,1.8,24.8,0.97)
  for (const y of [8.3,12.3,16.3,20.3]) b.box('stone',x+3.65,y,front+1.02,1.29,0.23,0.33)
  for (const z of [28,34,40,46,52,58]) {
    b.box('glass', main.east+0.08,13.43,z,0.22,12.81,5.57)
    for (const h of [8.2,12.3,16.42]) b.box('metal',main.east+0.2,h,z,0.17,0.5,5.6)
  }
  const span = (end-26)/4
  b.box('darkGlass', (26+right)/2,1.76,59.14,26-right,3.52,0.32)
  b.box('wall', (26+right)/2,4.26,60.62,26-right,1.61,3.84)
  b.box('trim', (26+right)/2,3.46,62.55,26-right,0.16,0.3)
  if (b.pixel) for (const xx of [21.27,22.6,23.93]) {
    b.box('nosing', xx,4.18,62.59,0.61,0.51,0.12)
  }
  b.box('stone', (26+right)/2,0.12,61,26-right,0.24,4.6)
  for (const xx of [right+0.45,25.56]) b.box('wall',xx,1.8,62,0.8,3.6,0.86)
  for (let i = 0; i < 4; i++) {
    const cx = 26 + (i+0.5)*span
    b.box('glass',cx,5.62,entry+0.1,span-0.32,10.13,0.24)
    for (const y of [3.46,7.03]) b.box('louver',cx,y,entry+0.28,span-0.32,0.74,0.2)
    for (const y of [1.82,5.21,8.84]) b.box('metal',cx,y,entry+0.28,span-0.33,0.072,0.16)
    for (const d of [-1.24,0,1.24]) b.box('trim',cx+d,5.6,entry+0.28,0.064,10.1,0.14)
    b.box('wall',cx-span/2,6.09,entry+0.39,0.55,12.18,1.22)
    b.box('stone',cx,0.32,entry+0.32,span,0.64,0.8)
  }
  for (let i=0;i<6;i++) {
    b.box('trim', 25.1+3.74*i,0.012,67,0.09,0.024,5.5)
    b.box('metal', 26.97+3.74*i,0.083,65,1.5,0.16,0.2)
  }
  for (const xx of [19,24]) b.cylinder('stone',xx,0.29,66,0.31,0.34,0.58,8)
}

export function southFacade(b: ModelBuilder) {
  rearWindows(b)
  archiveCorner(b)
}
