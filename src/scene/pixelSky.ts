import { DataTexture, NearestFilter, SRGBColorSpace } from 'three'

// 固定在画面背后的晴日远景。坐标从左上角起算，上传时按纹理的行序存放。
export function makePixelSky(aspect: number) {
  const width = Math.max(258, Math.min(810, Math.round(270 * aspect)))
  const height = Math.max(1, Math.min(800, Math.round(width / aspect)))
  const east = width - 480
  const skyGap = Math.round((height - 270) * 0.16)
  const data = new Uint8Array(width * height * 4)
  function line(x: number, y: number, length: number, rgb: number) {
    if (y < 0 || y >= height) return
    for (let i = Math.max(0, x); i < Math.min(width, x + length); i++) {
      const p = ((height - y - 1) * width + i) * 4
      data[p] = rgb >> 16
      data[p+1] = (rgb >> 8) & 255
      data[p+2] = rgb & 255
      data[p+3] = 255
    }
  }

  for (let y = 0; y < height; y++) {
    const t = 1 - (1 - Math.min(y / (height * 0.78), 1)) ** 2
    line(0, y, width, (Math.round(19 + t * 178) << 16)
      + (Math.round(137 + t * 97) << 8) + Math.round(241 + t * 13))
  }

  // 沿云团的上缘留暖白高光，下部用蓝紫色阴影和浅青色反光收边。
  const sun = 0xfffae5, white = 0xfffefb, shade = 0xd0defd, cool = 0x97c5fc, bounce = 0x95e2fe
  function oval(x: number, y: number, w: number, h: number, rgb: number) {
    for (let j = -h; j <= h; j++) {
      const r = Math.floor(w * Math.sqrt(1 - (j / (h + 0.4)) ** 2))
      line(x - r, y + j, 2*r + 1, rgb)
    }
  }
  function cloud(base: number, puffs: [number, number, number][]) {
    const direction = puffs[0][0] < 240 ? 1 : -1
    const drop = direction === 1 ? skyGap : Math.round(skyGap * 0.67)
    base += drop
    puffs = puffs.map(([x, y, r]) => [x + (direction < 0 ? east : 0), y + drop, r])
    for (const [x,y,r] of puffs) {
      oval(x,y,r,r,white)
      oval(x + direction * Math.round(r * 0.58), y - Math.floor(r / 2), Math.ceil(r * 0.46), Math.ceil(r * 0.42), white)
    }
    for (const [x,y,r] of puffs) {
      const d = Math.round(r * 0.28)
      oval(x-d, y-d, r-d, r-d, sun)
      oval(x+d, y+d, r, r-d, shade)
      oval(x+2*d, y, r-2*d, r-2*d, shade)
      oval(x-d, y-d, d, Math.ceil(d*0.7), white)
    }
    for (const [x,y,r] of puffs) {
      const d = Math.round(r * 0.28)
      oval(x+d, y+2*d, r-d, r-2*d, cool)
      oval(x, y+2*d, Math.ceil(r/2), Math.ceil(r/4), cool)
      oval(x-d, y+3*d, d, Math.ceil(d/2), bounce)
    }
    const start = puffs[puffs.length - 1][0]
    for (const [x,y,w,h] of [[-32,0,37,2], [-11,-1,9,2], [-1,0,8,1], [6,0,7,1], [17,1,5,0], [23,2,3,0]]) {
      oval(start + x*direction, base+y, w, h, bounce)
    }
  }
  oval(443 + east,43 + Math.round(skyGap * 0.67),48,16,cool)
  cloud(45, [
    [479,16,17], [452,21,25], [439,21,15], [426,29,12], [413,23,12],
    [402,28,10], [390,35,7], [384,32,5], [379,37,6], [370,42,4],
  ])
  cloud(54, [
    [480,38,25], [462,38,14], [451,41,11], [443,39,9], [433,35,14],
    [417,42,9], [408,47,6], [401,49,4], [395,51,3],
  ])
  cloud(72, [
    [479,55,16], [461,54,12], [453,60,8], [445,61,7], [436,66,7], [426,69,4],
  ])
  oval(12,46 + skyGap,44,24,cool)
  cloud(57, [
    [0,26,19], [16,30,12], [23,32,12], [30,39,9], [44,38,13], [55,45,8], [63,45,6], [69,51,5], [77,54,3],
  ])
  cloud(79, [
    [0,55,21], [20,63,16], [31,66,9], [42,64,11], [55,70,7], [64,74,4],
  ])

  for (const [x,y,w] of [[109,35,19], [117,34,7], [132,35,4], [329,31,8], [335,30,12], [348,31,7]]) {
    if (width > 328) line(x + (x > 240 ? east : 0), y + skyGap, w, 0x9fe2ff)
  }
  // 鸟群错开翼尖的方向，让中间的天空保持开阔。
  for (const [x,y,w] of [
    [287,23,2], [289,24,2], [291,23,1], [292,22,2],
    [300,15,3], [303,16,2], [305,15,1], [306,14,3],
    [310,20,2], [312,21,1], [313,20,3],
  ]) line(x - 300 + Math.round(width * 0.62), y + skyGap, w, white)

  const texture = new DataTexture(data, width, height)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
