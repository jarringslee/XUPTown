export type Environment = {
  time: 'day' | 'night'
  weather: 'clear' | 'rain' | 'snow'
}

// 白模用固定光照。像素版按天气与时段取值，切换不重建场地或镜头。
const neutral = {
  sky: '#e5f2ff', ground: '#d2c8bb', ambient: 1.92, key: '#fff2db', intensity: 2.18,
}
const lighting = {
  clear: {
    day: { sky: '#c0e0ff', ground: '#a6a0df', ambient: 1.85, key: '#fff0cc', intensity: 3.6 },
    night: { sky: '#7899ff', ground: '#6858bb', ambient: 0.68, key: '#8bb6ff', intensity: 0.91 },
  },
  rain: {
    day: { sky: '#c8e0f9', ground: '#a8b4cf', ambient: 2.42, key: '#e3f4ff', intensity: 0.72 },
    night: { sky: '#8a9ed1', ground: '#817d9c', ambient: 0.77, key: '#99c2ec', intensity: 0.28 },
  },
  snow: {
    day: { sky: '#d2e6ff', ground: '#c4d0ec', ambient: 2.2, key: '#fff7ee', intensity: 1.22 },
    night: { sky: '#90acfa', ground: '#9d95d6', ambient: 0.85, key: '#abbfff', intensity: 0.56 },
  },
}

export function lightingFor({ time, weather }: Environment, pixel: boolean) {
  return pixel ? lighting[weather][time] : neutral
}
