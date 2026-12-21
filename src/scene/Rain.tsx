import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, type DataTexture, ShaderMaterial, Vector3 } from 'three'
import { lampHeight, pathLamps } from './layout'
import { drift, span } from './rainCover'

const count = 14800

function makeDrops() {
  // 每条线两端共用落点和起始相位。位移在顶点着色器中计算，逐帧只更新时间。
  let seed = 137
  function sample() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const data = new Float32Array(count * 6)
  for (let i = 0; i < data.length; i += 6) {
    data[i] = data[i+3] = sample()
    data[i+1] = data[i+4] = sample()
    data[i+2] = data[i+5] = sample()
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(data, 3))
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      cover: { value: null }, seconds: { value: 0 }, night: { value: false },
      lamps: { value: pathLamps.map(l => new Vector3(l.x, lampHeight, l.z)) },
    },
    vertexShader: `
      uniform sampler2D cover;
      uniform float seconds;
      uniform bool night;
      uniform vec3 lamps[${pathLamps.length}];
      varying vec4 tint;
      void main() {
        vec2 grid = vec2(textureSize(cover, 0));
        vec2 hit = ((floor(position.xy * grid) + 0.5) / grid - 0.5) * ${span}.0;
        float ground = texture2D(cover, hit / ${span}.0 + 0.5).r;
        float speed = 12.0 + 6.0 * fract(position.z * 183.0);
        float weight = fract(position.z * 67.0);
        float end = float(gl_VertexID % 2);
        float altitude = 54.0 - mod(position.z * 57.0 + speed * seconds, 57.0);
        float offset = altitude - ground;
        float zoom = projectionMatrix[1][1] * (isOrthographic ? 45.0 : 0.39);
        float len = (0.35 + 0.58 * weight) / max(1.0, sqrt(zoom));
        float y = max(ground + 0.025, altitude + end * len);
        vec3 p = vec3(hit.x - ${drift} * y, y, hit.y);
        float alpha = (0.13 + 0.32 * weight) * (1.0 - 0.6 * end);
        // 撞到表面后用短暂的横向亮点表现飞溅，重生前隐藏。
        if (offset < 0.0) {
          float t = min(1.0, -offset / (speed * 0.115));
          p.xz += vec2(viewMatrix[0][0], viewMatrix[2][0]) * (end - 0.5) * (0.09 + t * 0.32);
          p.y = ground + 0.03 + t * (1.0-t) * 0.24;
          alpha = (1.0-t) * 0.69;
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float distanceFade = smoothstep(7.0, 23.0, -mv.z) * (1.0-smoothstep(47.0, 112.0, -mv.z));
        alpha *= isOrthographic ? mix(0.18, 0.75, smoothstep(1.0, 4.0, zoom)) : distanceFade;
        alpha *= smoothstep(0.0, 12.0, ${(span * 0.5).toFixed(1)} - max(abs(hit.x), abs(hit.y)));
        vec3 color = vec3(0.83, 0.95, 1.0);
        if (night) {
          float warmth = 0.0;
          for (int i = 0; i < ${pathLamps.length}; i++)
            warmth += 1.0 - smoothstep(0.0, 7.0, distance(p, lamps[i]));
          color = mix(vec3(0.37, 0.62, 1.0), vec3(1.0, 0.75, 0.38), warmth);
          alpha *= 0.74 + warmth;
        }
        tint = vec4(color, alpha);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec4 tint;
      void main() {
        gl_FragColor = tint;
        #include <colorspace_fragment>
      }
    `,
  })
  return {
    geometry, material,
    configure(cover: DataTexture, night: boolean, economy: boolean) {
      material.uniforms.cover.value = cover
      material.uniforms.night.value = night
      geometry.setDrawRange(0, economy ? count : count * 2)
    },
    advance(dt: number) {
      material.uniforms.seconds.value += Math.min(dt, 0.1)
    },
  }
}

export function Rain({ cover, night, economy, paused }: {
  cover: DataTexture; night: boolean; economy: boolean; paused: boolean
}) {
  const drops = useMemo(() => makeDrops(), [])
  const { geometry, material } = drops
  const invalidate = useThree(s => s.invalidate)
  useLayoutEffect(() => {
    drops.configure(cover, night, economy)
    invalidate()
  }, [cover, drops, night, economy, invalidate])
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      if (!document.hidden) invalidate()
    }, 1000 / (economy ? 20 : 30))
    return () => clearInterval(timer)
  }, [economy, invalidate, paused])
  useFrame((_state, dt) => {
    if (!paused) drops.advance(dt)
  })
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])
  return <lineSegments geometry={geometry} material={material} frustumCulled={false} renderOrder={1} />
}
