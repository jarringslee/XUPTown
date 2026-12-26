import { yardY as y, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'
import { parkedCar } from './northStreet'
import type { Finish } from './pixelTiles'

const storey = 3.72
const top = y + 3 * storey

// 104946、104954、105143。北面四组窗，靠院一面两组。东墙两端的粉色壁柱夹着窗格。
function exterior(b: ModelBuilder) {
  const white = b.pixel ? 'porcelain' : 'wall'
  const band = b.pixel ? 'brickWalk' : 'stone'
  const silver = b.pixel ? 'alloy' : 'trim'
  const shell: PlanPoint[] = [[-257,-321],[-237,-321],[-237,-270],[-248,-270],
    [-248,-278],[-246.3,-278],[-246.3,-310],[-257,-310]]
  const roof: PlanPoint[] = [[-257.13,-321.13],[-236.4,-321.13],[-236.4,-269.87],
    [-248.24,-269.87],[-248.24,-309.87],[-257.13,-309.87]]

  // 北端首层中间两扇窗内退，留出带台阶的凹口。院内二、三层缩进 1.7 米做外廊。
  const recessed: PlanPoint[] = [[-252,-321],[-252,-319.72],[-242,-319.72],[-242,-321]]
  const base = [shell[0],...recessed,...shell.slice(1)]
  b.slab(band,base,y,y+0.94)
  b.slab(white,base,y+0.94,y+3.37)
  b.slab(white,shell,y+3.37,top-0.22)
  b.slab(band,roof,top-0.22,top+0.7)
  b.slab('roof',[...shell.slice(0,4),[-248,-310],shell[7]],top+0.7,top+0.8)
  b.box('stone',-247,y+0.23,-320.37,10,0.46,1.33)
  b.box('stone',-247,y+0.118,-321.26,10,0.236,0.46)
  b.box('sign',-247,y+1.92,-319.78,0.87,0.55,0.15)

  function windowBay(x: number, z: number, side: 'east'|'north'|'south', i: number, ac: boolean) {
    const h = y + 2.04 + i*storey
    const w = side==='east' ? 2.05 : 2.62
    const part = (finish: Finish, d: number, level: number, out: number, width: number, height: number, depth: number) => {
      if (side==='east') b.box(finish,x+out,level,z+d,depth,height,width)
      else b.box(finish,x+d,level,z+(side==='north'?-out:out),width,height,depth)
    }
    part(silver,0,h,0.026,w+0.12,1.95,0.12)
    part('glass',0,h,0.104,w,1.82,0.077)
    part(silver,0,h+0.49,0.153,w,0.076,0.059)
    part(silver,0,h-0.21,0.157,0.074,1.36,0.063)
    if (ac) {
      part(silver,0.43,h-1.32,0.24,0.95,0.56,0.49)
      part('louver',0.34,h-1.32,0.5,0.57,0.41,0.055)
    }
  }
  for (let i=0; i<3; i++) {
    for (let j=0; j<4; j++) {
      const setback = !i && (j===1 || j===2)
      windowBay(-254.5+j*5,setback?-319.72:-321,'north',i,!!i && (j===1 || j===3 || i*j===2))
      if (j<2) windowBay(-254.5+j*4.65,-310,'south',i,false)
    }
    for (let j=0;j<13;j++) {
      windowBay(-237,-319+j*3.91,'east',i,!!i && (j+2*i)%4===2)
    }
  }
  for(let j=0;j<=13;j++){
    const z = -320.95+j*3.91
    b.box(band,-236.89,y+5.49,z,0.31,10.98,0.26)
  }
  b.box(band,-236.43,y+3.64,-316.93,1.22,0.19,8.24)
}

// 105024–105057。八间卷帘门上方有两层开放长廊，南端两间突出到廊墙外缘。
function galleries(b: ModelBuilder) {
  const white = b.pixel ? 'porcelain' : 'wall'
  const steel = b.pixel ? 'steel' : 'roof'
  b.box(white,-247.03,y+1.77,-294,1.52,3.54,32)
  for (let i=0;i<10;i++) {
    const z = -308+4*i
    const x = i<8 ? -247.81 : -248.07
    b.box('shadow',x,y+1.65,z,0.14,3.29,3.59)
    b.box(i%3===1?'louver':steel,x-0.074,y+1.59,z,0.11,3.15,3.33)
    b.box('metal',x-0.16,y+3.25,z,0.42,0.24,3.6)
    if(i<8) b.box(white,-247.91,y+1.76,z-1.86,0.29,3.52,0.37)
    else b.box(white,-248.42,y+3.54,z,0.99,0.18,3.85)
    for (let level=1;level<3;level++) {
      const h = y+level*storey
      if (i<8) {
        b.box('roof',-247.15,h-0.11,z-1.78,1.81,0.38,0.24)
        b.box('darkGlass',-246.34,h+1.79,z-0.48,0.14,1.57,1.8)
        b.box(i===0?'grille':'metal',-246.36,h+1.22,z+1.19,0.17,2.44,0.94)
        if((level+i)%4===1) b.box('trim',-246.69,h+2.96,z,0.62,0.43,0.83)
      } else {
        b.box('glass',-248.045,h+1.89,z,0.14,1.72,1.77)
        b.box('trim',-248.14,h+1.89,z,0.08,1.75,0.09)
      }
    }
  }
  for (const h of [y+storey,y+2*storey]) {
    b.box('stone',-247.18,h-0.106,-294,1.8,0.22,32)
    b.box(white,-247.98,h+0.51,-294,0.24,1.16,32)
    b.box('trim',-247.98,h+1.1,-294,0.29,0.086,32)
  }
}

// 105121。只到二层的露天铁梯贴南墙，坡梁与两道扶手跟随同一段踏步。
function escapeStair(b: ModelBuilder) {
  const red = b.pixel?'cafeRed':'metal'
  const silver = b.pixel?'silver':'roof'
  const x = -242.5, end = -246.28, z = -269.22, h = y+storey
  b.box('stone',-247.14,h-0.12,z,1.72,0.24,1.56)
  b.box('wall',-247.14,h+2.85,z,1.72,0.16,1.62)
  b.box('metal',-247.14,h+1.2,-269.955,1.07,2.4,0.14)
  b.box(b.pixel?'lamp':'trim',-247.14,h+2.71,z,0.48,0.12,0.48)
  for(let i=0;i<18;i++) {
    b.box('metal',x+(end-x)*(i+0.5)/18,y+storey*(i+1)/18-0.032,z,0.22,0.064,1.24)
  }
  for(const t of [z-0.61,z+0.61]) {
    b.panel(red,x,t,end,t,y-0.07,y+0.19,0.091,storey)
    for(const height of [0.63,1.16]) {
      b.panel(red,x,t,end,t,y+height,y+height+0.061,0.063,storey)
    }
    for(let i=0;i<=6;i++) b.box(silver,x+(end-x)*i/6,y+0.64+storey*i/6,t,0.06,1.16,0.06)
  }
  b.box(red,-247.14,h+1.17,z+0.61,1.72,0.08,0.085)
  b.box(red,-247.95,h+1.17,z,0.085,0.08,1.26)
  for(let i=0;i<6;i++) b.box(red,-247.95+0.28*i,h+0.57,z+0.61,0.055,1.14,0.055)
  for(let i=1;i<=4;i++) b.box(red,-247.95,h+0.57,z+0.61-i*0.3,0.059,1.14,0.059)
}

// 105041、105043。红色钢架每跨停两辆车，后上方一条挡雨板，下方仍能看到铁栏。
function carport(b: ModelBuilder) {
  const silver = b.pixel ? 'steel' : 'roof'
  const frame = b.pixel ? 'grille' : 'metal'
  b.panel(silver,-273,-295.09,-264,-295.09,y+3.68,y+3.83,27.82,0.83)
  b.panel(silver,-264,-295.09,-263.72,-295.09,y+4.51,y+4.66,27.82,-0.63)
  b.box(silver,-272.88,y+2.89,-295.09,0.14,1.65,27.82)
  b.box(frame,-264.58,y+4.03,-295.09,0.12,0.15,27.78)
  for(let j=0;j<=5;j++) {
    const z = -308.8+j*5.49
    b.box(frame,-264.58,y+2.21,z,0.14,4.42,0.14)
    b.box(frame,-272.74,y+1.86,z,0.14,3.72,0.14)
    b.panel(frame,-272.93,z,-264.09,z,y+3.51,y+3.69,0.14,0.807)
    b.panel(frame,-264.58,z,-266.32,z,y+3.22,y+3.35,0.11,0.79)
    if (j<5) b.panel(frame,-264.58,z,-264.58,z+1.13,y+3.36,y+3.5,0.13,0.69)
  }
  const paint: Finish[] = ['wall','metal','seam','shadow','roof','grille','metal','shadow','wall','metal']
  paint.forEach((color,i)=>{
    const z = -308.8+(i+0.5)*2.745
    b.box('trim',-272.77,y+2.39,z,0.12,0.24,0.82)
    if(i!==7) parkedCar(b,-267.52+0.24*Math.sin(i*19),z,b.pixel?color:'roof',y,Math.PI/2)
  })
}

// 105101。三个独立的蓝色洗车位向东开口，灯框嵌在顶板下方。
function washBays(b: ModelBuilder) {
  const blue = b.pixel?'sign':'metal'
  const gold = b.pixel?'brass':'stone'
  const light = b.pixel?'lamp':'trim'
  b.box('metal',-272.84,y+2.03,-275,0.3,4.06,12)
  b.box('shadow',-268.5,y+0.04,-275,9,0.08,12)
  b.box('roof',-268.5,y+4.18,-275,9.1,0.24,12.16)
  b.box(blue,-264.03,y+3.55,-275,0.22,1.02,12.03)
  for (let i=0;i<=3;i++) {
    const z = -280.93+3.95*i
    b.box(i===0 || i===3?'metal':blue,-268.46,y+2.05,z,8.85,4.1,0.14)
    b.box('trim',-264.06,y+1.55,z,0.13,3.1,0.16)
    if (i===3) break
    const c=z+1.975
    b.box(blue,-272.41,y+1.23,c,0.66,2.39,1.14)
    b.box('trim',-272.05,y+1.64,c,0.13,0.42,0.64)
    b.box(gold,-264.66,y+0.095,c,0.17,0.031,2.6)
    for(const s of [-1,1]) {
      b.box(gold,-268.13,y+0.097,c+s*1.37,7.12,0.036,0.14)
      b.box(light,-268.54,y+4.04,c+s*1.1,5.2,0.062,0.09)
      b.box(light,-268.54+s*2.56,y+4.04,c,0.08,0.062,2.18)
    }
  }
  // 东立面从南向北读「自助洗车」。
  const letters = [
    '...#... .#####. .#...#. .#####. .#...#. .#####. .#...#. .#####.',
    '....#.. ###.#.. #.#.### ###.#.# #.#.#.# ###.#.# #.##..# ###..##',
    '#..#.#. .#.#### ...#.#. #....#. .###### ....##. .#..##. #..#.##',
    '...#... ####### ..#.... .#..#.. .###### ....#.. ####### ....#..',
  ]
  letters.forEach((letter,i)=>letter.split(' ').forEach((row,j)=>{
    for(const run of row.matchAll(/#+/g)) {
      const n = run[0].length
      const z = -271.25-i*2.5+(3.5-run.index-n/2)*0.11
      b.box('trim',-263.89,y+3.9-j*0.097,z,0.07,0.098,n*0.11)
    }
  }))
}

export function serviceCourt(b: ModelBuilder) {
  exterior(b)
  galleries(b)
  escapeStair(b)
  carport(b)
  washBays(b)
}
