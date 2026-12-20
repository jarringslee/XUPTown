import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import campus from './assets/campus.webp'
import campusPortrait from './assets/campus-portrait.webp'
import letter from './assets/letter.svg'
import wordmark from './assets/wordmark.svg'
import './App.css'

const Viewer = lazy(() => import('./scene/Viewer'))

class SceneBoundary extends Component<{ children: ReactNode; leave: () => void }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="notice" role="alert">
        <strong>场景暂时无法打开</strong>
        <p>请检查网络，并确认浏览器已开启硬件加速且支持 WebGL 2。</p>
        <button onClick={this.props.leave}>返回标题页</button>
        <button onClick={() => location.reload()}>重新加载</button>
      </main>
    )
  }
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const leave = () => setEntered(false)
  if (entered) return (
    <SceneBoundary leave={leave}>
      <Suspense fallback={<main className="notice" role="status">正在搭建小镇…<button onClick={leave}>返回</button></main>}>
        <Viewer leave={leave} />
      </Suspense>
    </SceneBoundary>
  )
  return (
    <main className="cover">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet={campusPortrait} />
        <img className="campus" src={campus} alt="" fetchPriority="high" />
      </picture>
      <h1 className="title">
        <img className="letter" src={letter} alt="" />
        <img className="wordmark" src={wordmark} alt="漫邮小镇 · XUPTown" />
      </h1>
      <button className="enter" onClick={() => setEntered(true)}>
        进入场景
        <svg width="18" height="18" viewBox="0 0 9 9" fill="currentColor" aria-hidden="true">
          <path d="M2 0h2v1h1v1h1v1h1v1h1v1H7v1H6v1H5v1H4v1H2V7h1V6h1V5h1V4H4V3H3V2H2z" />
        </svg>
      </button>
    </main>
  )
}
