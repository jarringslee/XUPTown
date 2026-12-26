import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PCFShadowMap } from 'three'
import { SceneFrame } from './SceneFrame'
import { CameraRig, type Request, type View } from './CameraRig'
import type { Environment } from './environment'
import { Site } from './Site'
import './viewer.css'

const views = [
  ['overview', '斜俯视', 'M3 8 12 3l9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5'],
  ['front', '正面', 'M2 6h20L12 2 2 6ZM5 9v8m5-8v8m4-8v8m5-8v8M4 18h16M2 21h20'],
  ['west', '西侧', 'M3 8l9-5 9 5v11l-9 3-9-3V8Zm9 14V11L3 8m9 3 9-3M7 10v9'],
  ['lake', '临湖', 'M4 12V5h16v7M8 6v5m4-5v5m4-5v5M2 15q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0'],
  ['avenue', '长道', 'M3 21 8 3m13 18L16 3M12 3v3m0 12v3M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['activity', '大活', 'M2 20h20M4 20V5h16v15M4 12l4-4 4 4 4-4 4 4H4m4 8v-5h8v5'],
  ['bridge', '木桥', 'M2 14h20M3 17V6l6 8 6-8 6 8V6H3m18 8v3M2 20q2 2 5 0t5 0 5 0 5 0'],
  ['ring', '环岛', 'M12 2v3m0 14v3M2 12h3m14 0h3M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4'],
  ['garden', '小园', 'M2 20h20M4 20V5h16v15M9 20a6 6 0 1 1 6 0'],
  ['forest', '林道', 'M3 21l6-8m12 8-6-8M12 4v6M6 2 2 10h8ZM6 10v5m12-13-4 8h8Zm0 8v5'],
  ['trail', '林口', 'M3 20h18M6 17l5-7m7 7-5-7M4 4v8m16-8v8M2 7h4m12 0h4'],
  ['eastGate', '东门', 'M2 20h20M4 20V6h9v14M3 6h11M7 10h3m6 10V8h4v12M14 16h2'],
  ['overpass', '天桥', 'M2 5q10 10 20 0M2 19q10-10 20 0M7 9v6m10-6v6'],
  ['alumni', '校友林', 'M2 20h20M7 20v-7m10 7v-6M7 3C5 3 2 8 2 11a5 5 0 0 0 10 0c0-3-3-8-5-8Zm7 5c1-2 2-3 3-3 2 0 5 5 5 7a5 5 0 0 1-8 4'],
  ['south', '馆南', 'M2 20h20M6 20v-4m12 4v-4M6 6l-4 10h8Zm12 0-4 10h8ZM4 4h16M12 4v8'],
  ['northwest', '西北角', 'M2 21h20M4 21V5h10v16M14 9h6v12M7 9h4m-4 4h4m-3 8v-4h2v4m7-8h1m-1 4h1'],
  ['teaching', '教学楼', 'M2 20h20M4 20V8l8-5 8 5v12M3 9h18M7 12v5m10-5v5M10 20v-6h4v6'],
  ['courtyard', '内院', 'M2 21V6h5v15m10 0V6h5v15M7 8h10M7 13h10M2 21h20M9 21l2-5h2l2 5'],
  ['gate', '北门', 'M2 21h20M4 21V10h5v11m6 0V8h5v13M16 8V3h3v5M3 10h7m4-2h7M9 14h6'],
] as const
const weatherLabels = { clear: '晴', rain: '雨', snow: '雪' } as const
const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  day: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  night: 'M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11ZM17 3v5m-2.5-2.5h5',
  clear: 'M2 18h20M5 21h11M3 14h18M6 14a6 6 0 0 1 12 0M12 2v2M3 6l1.5 1.5M21 6l-1.5 1.5',
  rain: 'M6 14a4 4 0 0 1-.6-8 6.5 6.5 0 0 1 12.3 1A3.5 3.5 0 1 1 18 14ZM8 17l-1 3m6-3-1.5 4M18 17l-1 3',
  snow: 'M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3.3 7l17.4 10M3.3 17 20.7 7M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1',
  reset: 'M4 4v6h6M4 10a8.2 8.2 0 1 1 1.8 7.3',
  tree: 'M12 2 5 11h3l-5 7h18l-5-7h3L12 2Zm0 16v4',
  perf: 'M3 3v18h18M7 17v-5m5 5V6m5 11V9',
  help: 'M9 9a3 3 0 1 1 4 2.83c-1 .4-1 .7-1 1.7M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  photo: 'M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
}

function Icon({ path }: { path: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}

function Performance({ report }: { report: (s: string) => void }) {
  const sample = useRef({ start: 0, frames: 0 })
  useFrame(({gl}) => {
    const now = performance.now()
    const s = sample.current
    if (!s.start) { s.start = now; return }
    s.frames++
    const dt = now-s.start
    if (dt < 650) return
    const { calls, triangles } = gl.info.render
    report(`${Math.round(s.frames*1000/dt)} FPS · ${calls} 次绘制 · ${triangles.toLocaleString()} 三角面`)
    s.frames = 0
    s.start = now
  })
  return null
}

function Preview({ png, filename, close }: { png: Blob; filename: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    const url = URL.createObjectURL(png)
    el.querySelector('img')!.src = url
    el.querySelector('a')!.href = url
    el.showModal()
    return () => URL.revokeObjectURL(url)
  }, [png])
  return (
    <dialog ref={dialog} aria-label="画面预览" className="snapshot" onClose={close}>
      <img alt="当前机位的无界面场景预览" />
      <form method="dialog">
        <button>返回场景</button>
        <a download={filename}>下载 PNG</a>
      </form>
    </dialog>
  )
}

function ContextGuard() {
  const canvas = useThree(s => s.gl.domElement)
  const [lost, setLost] = useState(false)
  useEffect(() => {
    const fail = () => setLost(true)
    canvas.addEventListener('webglcontextlost', fail)
    return () => canvas.removeEventListener('webglcontextlost', fail)
  }, [canvas])
  if (lost) throw new Error('WebGL context lost')
  return null
}

function onResize(callback: () => void) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}

function economyRatio() {
  return Math.min(1, Math.sqrt(850_000 / (innerWidth * innerHeight)))
}

export default function Viewer({ leave }: { leave: () => void }) {
  const [request, setRequest] = useState<Request>({ view: 'front', sequence: 0 })
  const [pixel, setPixel] = useState(true)
  const [environment, setEnvironment] = useState<Environment>({ time: 'day', weather: 'clear' })
  const [crisp, setCrisp] = useState(true)
  const [trees, showTrees] = useState(true)
  const [monitor, toggleMonitor] = useState(false)
  const [stat, report] = useState('')
  const [help, setHelp] = useState(false)
  const [capture, setCapture] = useState<Blob | 'pending' | null>(null)
  const [economy, setEconomy] = useState(false)
  const ratio = useSyncExternalStore(onResize, economyRatio)

  function go(view: View) {
    setRequest(s => ({ view, sequence: s.sequence+1 }))
  }
  return (
    <main className="viewer" data-time={pixel ? environment.time : undefined}
      data-weather={pixel ? environment.weather : undefined} aria-label="三维场景">
      <Canvas flat shadows={{ type: PCFShadowMap }} dpr={economy ? ratio : [1, 1.75]}
        gl={{ antialias: true, alpha: false }} frameloop={monitor ? 'always' : 'demand'}
        fallback={<p className="unavailable">请使用支持 WebGL 2 的浏览器。</p>}>
        <ContextGuard />
        <CameraRig request={request} />
        <Site trees={trees} pixel={pixel} environment={environment} economy={economy} paused={!!capture} />
        {monitor && <Performance report={report} />}
        <SceneFrame crisp={pixel && crisp} capture={capture === 'pending'} done={setCapture} />
      </Canvas>
      <header className="tools top-left">
        <button onClick={leave} title="返回标题页" aria-label="返回标题页"><Icon path={paths.back}/></button>
        <span className="brand">XUPTown</span>
        <div className="style-switch" role="group" aria-label="场景风格">
          <button aria-pressed={pixel} onClick={() => setPixel(true)}>像素</button>
          <button aria-pressed={!pixel} onClick={() => setPixel(false)}>白模</button>
        </div>
      </header>
      {pixel && (
        <div className="tools time-switch">
          <div role="group" aria-label="时段">
            {(['day', 'night'] as const).map(time => (
              <button key={time} aria-pressed={environment.time === time}
                onClick={() => setEnvironment(current => ({ ...current, time }))}>
                <Icon path={paths[time]}/>{time === 'day' ? '白天' : '夜晚'}
              </button>
            ))}
          </div>
          <span className="rule" />
          <div role="group" aria-label="天气">
            {(['clear', 'rain', 'snow'] as const).map(weather => (
              <button key={weather} aria-pressed={environment.weather === weather}
                onClick={() => setEnvironment(current => ({ ...current, weather }))}>
                <Icon path={paths[weather]}/>{weatherLabels[weather]}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="tools top-right">
        <button aria-label="显示植被" title={trees ? '隐藏植被' : '显示植被'}
          aria-pressed={trees} onClick={() => showTrees(!trees)}><Icon path={paths.tree}/></button>
        <button aria-label="性能统计" title="性能统计" aria-pressed={monitor}
          onClick={() => { toggleMonitor(!monitor); report('') }}><Icon path={paths.perf}/></button>
        <button aria-label="保存画面" title="保存画面" onClick={() => setCapture('pending')}><Icon path={paths.photo}/></button>
        <button aria-label="操作说明" title="操作说明" aria-expanded={help} onClick={() => setHelp(!help)}><Icon path={paths.help}/></button>
      </div>
      <div className="readouts">
        {monitor && <output>{stat || '正在测量…'}</output>}
        {help && (
          <div className="instructions">
            <strong>镜头操作</strong>
            <p>左键平移 · 右键旋转 · 滚轮缩放</p>
            <p>单指平移 · 双指缩放或旋转</p>
            <p>方向键转动镜头或调整俯仰</p>
            <p>点选机位可回到对应构图</p>
            {pixel && <label><input type="checkbox" checked={crisp}
              onChange={e => setCrisp(e.target.checked)} /> 轮廓像素化</label>}
            <label><input type="checkbox" checked={economy}
              onChange={e => setEconomy(e.target.checked)} /> 流畅模式（降低分辨率和雨雪密度）</label>
          </div>
        )}
      </div>
      <nav className="tools presets" aria-label="观察机位">
        {views.map(([id, title, path]) =>
          <button key={id} aria-pressed={request.view===id} onClick={() => go(id)}>
            <Icon path={path}/>{title}
          </button>
        )}
        <span className="rule" />
        <button aria-label="复位" title="复位至初始视角" onClick={() => go('front')}><Icon path={paths.reset}/></button>
      </nav>
      <p className="hint">左键平移　右键旋转　滚轮缩放</p>
      {capture instanceof Blob && <Preview png={capture} close={() => setCapture(null)}
        filename={`xuptown-${pixel ? 'pixel' : 'white'}${pixel && environment.weather !== 'clear' ? '-' + environment.weather : ''}${pixel && environment.time === 'night' ? '-night' : ''}-${request.view}.png`} />}
    </main>
  )
}
