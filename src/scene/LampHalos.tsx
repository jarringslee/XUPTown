import { useEffect, useMemo } from 'react'
import { AdditiveBlending, DataTexture, SpriteMaterial } from 'three'
import { lampHeight, sceneLamps } from './layout'

// 只在灯头附近叠加光晕。保留深度测试，让前景能遮住远处的灯。
function makeGlow() {
  const size = 48
  const data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = (i % size + 0.5) / size - 0.5
    const y = (Math.floor(i / size) + 0.5) / size - 0.5
    const glow = Math.max(0, 1 - 2 * Math.hypot(x, y)) ** 3
    data.set([255, 255, 255, Math.round(180 * glow)], i * 4)
  }
  const map = new DataTexture(data, size, size)
  map.needsUpdate = true
  const material = new SpriteMaterial({
    color: '#ffab49', map, transparent: true, depthWrite: false, blending: AdditiveBlending,
  })
  return { map, material }
}

export function LampHalos() {
  const glow = useMemo(() => makeGlow(), [])
  useEffect(() => () => {
    glow.material.dispose()
    glow.map.dispose()
  }, [glow])
  return sceneLamps.map(({ x, z }) => (
    <sprite key={`${x},${z}`} position={[x, lampHeight, z]} scale={[6, 5, 1]} material={glow.material} />
  ))
}
