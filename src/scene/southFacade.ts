import { archive, archiveBays, endBay, main } from './layout'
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

// 馆 017。门在塔楼东面，向西凹入，南侧再退一个小开间。
function archiveCorner(b: ModelBuilder) {
  const { x, width, front, entry } = archive
  const right = x + width
  const lintel = 3.28, doorX = right-1.72, doorZ = entry+1.95
  const south = front+0.8
  b.box('wall',x+width/2,(lintel+25.2)/2,(entry+south)/2,width,25.2-lintel,south-entry)
  b.slab('wall', [
    [x,entry], [doorX,entry], [doorX,entry+3.9], [right,entry+3.9],
    [right,front-2.2], [right-1.35,front-2.2], [right-1.35,front-0.52],
    [right,front-0.52], [right,south], [x,south],
  ],0,lintel)
  b.box('stone', x+width/2,25.28,front-4.4,width+0.24,0.22,10.63)
  b.box('darkGlass', x+3.65,15.3,front+0.84,1.26,18.1,0.18)
  for (const xx of [x+2.13,x+5.22]) b.box('wall', xx,12.4,front+1.23,1.8,24.8,0.97)
  for (const y of [8.3,12.3,16.3,20.3]) b.box('stone',x+3.65,y,front+1.02,1.29,0.23,0.33)
  for (const z of [28,34,40,46,52,58]) {
    b.box('glass', main.east+0.08,13.43,z,0.22,12.81,5.57)
    for (const h of [8.2,12.3,16.42]) b.box('metal',main.east+0.2,h,z,0.17,0.5,5.6)
  }
  b.box('darkGlass',doorX+0.07,1.77,doorZ,0.16,2.97,3.54)
  for (const dz of [-1.75,-0.94,0,0.94,1.75]) b.box('metal',doorX+0.18,1.76,doorZ+dz,0.12,2.99,0.09)
  for (const dz of [-0.12,0.12]) b.box('trim',doorX+0.28,1.47,doorZ+dz,0.09,0.66,0.06)
  b.box('metal',doorX+0.18,2.65,doorZ,0.15,0.1,3.6)
  b.box('stone',right-0.64,0.15,doorZ,2.16,0.3,3.83)
  b.box('stone',right+0.64,0.075,doorZ,0.4,0.15,3.83)
  b.box('wall',right+0.58,lintel+0.83,doorZ,1.18,1.66,4.22)
  b.box('trim',right+0.59,lintel,doorZ,1.21,0.1,4.28)
  if (b.pixel) for (const offset of [-0.82,0,0.82]) {
    b.box('deck',right+1.23,4.12,doorZ+offset,0.14,0.43,0.41)
  }
  // 门南的指示牌、通高窄窗及两侧突出的墙垛，留出底层小凹口。
  b.box('sign',right+0.06,1.66,front-3.55,0.16,1.15,1.92)
  b.box('trim',right+0.16,1.66,front-3.7,0.08,0.19,1.26)
  b.box('darkGlass',right-1.26,1.63,front-1.36,0.19,3,1.6)
  b.box('darkGlass',right+0.07,13.36,front-1.36,0.18,20.2,1.29)
  for (const y of [4.7,8.35,12.3,16.3,20.3]) b.box('stone',right+0.14,y,front-1.36,0.28,0.22,1.3)
  for (const z of [front-2.48,front-0.24]) b.box('wall',right+0.19,12.38,z,0.48,24.76,0.56)
  for (const z of [60.58,63.65,66.74]) {
    b.cylinder('stone',21.18,0.065,z,0.17,0.26,0.13,10)
    b.crown('stone',21.18,0.37,z,0.37,0.37,0.37,0)
  }
}

// 馆 018、020。四面玻璃都朝南，由东端的突出墙垛转入下一段实墙。
function steppedWindows(b: ModelBuilder) {
  const frame = b.pixel ? 'frame' : 'metal'
  for (const {left,right,z} of archiveBays) {
    const cx = (left+right)/2, span = right-left-0.78
    b.box('glass',cx,5.61,z+0.08,span,10.12,0.2)
    b.box('louver',cx,0.43,z+0.15,span,0.72,0.32)
    for (const y of [3.46,7.12]) b.box('louver',cx,y,z+0.21,span,0.79,0.2)
    for (const y of [1.85,2.48,4.48,5.28,6.1,8.46,9.37]) {
      b.box(frame,cx,y,z+0.2,span,0.072,0.11)
    }
    for (let i=1;i<6;i++) {
      b.box('stone',left+0.39+i*span/6,5.61,z+0.25,0.064,10.15,0.14)
    }
    b.box('stone',cx,10.65,z+0.19,span,0.14,0.46)
    b.box('wall',right-0.24,6.12,z+0.36,0.62,12.24,1.14)
    b.box('trim',right-0.24,12.26,z+0.36,0.68,0.12,1.22)
    // 车位随各段墙脚后退，西端给档案馆留出通道。
    const spaces = left === archiveBays[0].left ? 1 : 2
    for (let i=0; i<=spaces; i++) {
      const x = cx+2.65-i*2.65
      b.box('trim',x,0.013,z+3.86,0.09,0.026,5.38)
      if (i<spaces) b.box('metal',x-1.325,0.085,z+1.65,1.43,0.17,0.21)
    }
  }

  // 馆 021、022。最东一段换成三层成组窗，临湖的端墙越过窗面再收头。
  const {left,right,z} = endBay
  for (const y of [1.88,5.42,8.96]) {
    for (const [cx,span] of [[left+1.82,1.72],[right-3.64,4.13]]) {
      b.box('darkGlass',cx,y,z+0.07,span,1.89,0.18)
      b.box('trim',cx,y-0.98,z+0.18,span+0.24,0.16,0.46)
      b.box('stone',cx,y+0.98,z+0.17,span+0.24,0.15,0.38)
      b.box('stone',cx,y+0.1,z+0.2,span,0.08,0.11)
      for (const dx of [-span/2,span/2]) b.box('wall',cx+dx,y,z+0.18,0.17,2.07,0.42)
      b.box('stone',cx,y,z+0.2,0.09,1.91,0.13)
    }
  }
  const tip: [number,number] = [right+1.61,z+4.36]
  b.panel('wall',right-0.06,z-0.15,...tip,0,12.26,0.49)
  b.panel('trim',right-0.06,z-0.15,...tip,12.26,12.39,0.54)
}

export function southFacade(b: ModelBuilder) {
  rearWindows(b)
  archiveCorner(b)
  steppedWindows(b)
}
