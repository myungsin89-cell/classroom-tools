import React, { useState, useEffect, useRef, useCallback } from 'react'
import './Timer.css'

const pad = (n) => String(Math.floor(n)).padStart(2, '0')

const formatCountdown = (ms) => {
  const total = Math.max(0, ms)
  const h = Math.floor(total / 3600000)
  const m = Math.floor((total % 3600000) / 60000)
  const s = Math.floor((total % 60000) / 1000)
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

const formatStopwatch = (ms) => {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  const cs = Math.floor((ms % 1000) / 10)
  return `${pad(m)}:${pad(s)}.${pad(cs)}`
}

const PRESETS = [
  { label: '1분', ms: 60000 },
  { label: '3분', ms: 180000 },
  { label: '5분', ms: 300000 },
  { label: '10분', ms: 600000 },
  { label: '15분', ms: 900000 },
  { label: '20분', ms: 1200000 },
  { label: '30분', ms: 1800000 },
]

// ── 타이머 (카운트다운) ──────────────────────────────────────
function CountdownTimer() {
  const [totalMs, setTotalMs] = useState(300000)
  const [remaining, setRemaining] = useState(300000)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [inputH, setInputH] = useState('00')
  const [inputM, setInputM] = useState('05')
  const [inputS, setInputS] = useState('00')
  const [fullscreen, setFullscreen] = useState(false)
  const intervalRef = useRef(null)
  const endTimeRef = useRef(null)
  const sectionRef = useRef(null)

  const playAlarm = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()

      // 종소리: 기본음 + 배음 조합으로 풍성한 종 울림
      const bell = (startTime) => {
        [[880, 1.0], [1109, 0.6], [1480, 0.4], [2217, 0.25], [2960, 0.15]].forEach(([freq, amp]) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.type = 'sine'
          osc.frequency.value = freq
          gain.gain.setValueAtTime(amp, startTime)
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.5)
          osc.start(startTime)
          osc.stop(startTime + 1.5)
        })
      }

      // 3번 울림 (딩~ 딩~ 딩~)
      bell(ctx.currentTime)
      bell(ctx.currentTime + 1.7)
      bell(ctx.currentTime + 3.4)
    } catch {}
  }, [])

  const parseInput = useCallback(() => {
    const h = parseInt(inputH) || 0
    const m = parseInt(inputM) || 0
    const s = parseInt(inputS) || 0
    return (h * 3600 + m * 60 + s) * 1000
  }, [inputH, inputM, inputS])

  const applyInput = () => {
    const ms = parseInput()
    if (ms <= 0) return
    setTotalMs(ms); setRemaining(ms); setRunning(false); setFinished(false)
    clearInterval(intervalRef.current)
  }

  const start = () => {
    if (remaining <= 0) return
    setRunning(true); setFinished(false)
    endTimeRef.current = Date.now() + remaining
    intervalRef.current = setInterval(() => {
      const left = endTimeRef.current - Date.now()
      if (left <= 0) {
        clearInterval(intervalRef.current)
        setRemaining(0); setRunning(false); setFinished(true)
        playAlarm()
      } else {
        setRemaining(left)
      }
    }, 100)
  }

  const pause = () => { clearInterval(intervalRef.current); setRunning(false) }

  const reset = () => {
    clearInterval(intervalRef.current)
    setRemaining(totalMs); setRunning(false); setFinished(false)
  }

  const applyPreset = (ms) => {
    clearInterval(intervalRef.current)
    setTotalMs(ms); setRemaining(ms); setRunning(false); setFinished(false)
    setInputH(pad(Math.floor(ms / 3600000)))
    setInputM(pad(Math.floor((ms % 3600000) / 60000)))
    setInputS(pad(Math.floor((ms % 60000) / 1000)))
  }

  const toggleFullscreen = () => {
    if (!fullscreen) sectionRef.current?.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.()
  }

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handler)
    return () => { document.removeEventListener('fullscreenchange', handler); clearInterval(intervalRef.current) }
  }, [])

  const progress = totalMs > 0 ? remaining / totalMs : 0
  const urgency = remaining < totalMs * 0.2 && remaining > 0

  return (
    <div ref={sectionRef} className={`timer-section${fullscreen ? ' timer-fullscreen' : ''}`}>
      {!fullscreen && (
        <div className="timer-presets">
          {PRESETS.map(p => (
            <button key={p.ms} className="timer-preset-btn" onClick={() => applyPreset(p.ms)}>{p.label}</button>
          ))}
        </div>
      )}

      <div className={`timer-big-display${finished ? ' finished' : ''}`}>
        {formatCountdown(remaining)}
      </div>
      {finished && <div className="timer-alarm-text">⏰ 시간 종료!</div>}

      <div className="timer-bar-wrap">
        <div
          className={`timer-bar-fill${urgency ? ' urgency' : ''}${finished ? ' done' : ''}`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {!fullscreen && (
        <div className="timer-input-row">
          <input className="timer-input" maxLength={2} value={inputH}
            onChange={e => setInputH(e.target.value)} onBlur={applyInput} placeholder="00" />
          <span className="timer-colon">:</span>
          <input className="timer-input" maxLength={2} value={inputM}
            onChange={e => setInputM(e.target.value)} onBlur={applyInput} placeholder="05" />
          <span className="timer-colon">:</span>
          <input className="timer-input" maxLength={2} value={inputS}
            onChange={e => setInputS(e.target.value)} onBlur={applyInput} placeholder="00" />
          <button className="timer-set-btn" onClick={applyInput}>설정</button>
        </div>
      )}

      <div className="timer-btns">
        {!running
          ? <button className="timer-btn start" onClick={start} disabled={remaining <= 0}>▶ 시작</button>
          : <button className="timer-btn pause" onClick={pause}>⏸ 일시정지</button>
        }
        <button className="timer-btn reset" onClick={reset}>↺ 초기화</button>
        <button className="timer-btn fs-btn" onClick={toggleFullscreen}>
          {fullscreen ? '✕ 나가기' : '⛶ 전체화면'}
        </button>
      </div>
    </div>
  )
}

// ── 스톱워치 ─────────────────────────────────────────────────
function Stopwatch() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const [fullscreen, setFullscreen] = useState(false)
  const startTimeRef = useRef(null)
  const baseRef = useRef(0)
  const rafRef = useRef(null)
  const sectionRef = useRef(null)

  const tick = useCallback(() => {
    setElapsed(baseRef.current + (Date.now() - startTimeRef.current))
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const start = () => { startTimeRef.current = Date.now(); setRunning(true); rafRef.current = requestAnimationFrame(tick) }
  const stop = () => { cancelAnimationFrame(rafRef.current); baseRef.current += Date.now() - startTimeRef.current; setRunning(false) }
  const lap = () => setLaps(prev => [...prev, elapsed])
  const reset = () => {
    cancelAnimationFrame(rafRef.current)
    baseRef.current = 0; startTimeRef.current = null
    setElapsed(0); setRunning(false); setLaps([])
  }

  const toggleFullscreen = () => {
    if (!fullscreen) sectionRef.current?.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.()
  }

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handler)
    return () => { document.removeEventListener('fullscreenchange', handler); cancelAnimationFrame(rafRef.current) }
  }, [])

  return (
    <div ref={sectionRef} className={`timer-section${fullscreen ? ' timer-fullscreen' : ''}`}>
      <div className="timer-big-display sw">{formatStopwatch(elapsed)}</div>

      <div className="timer-btns">
        {!running
          ? <button className="timer-btn start" onClick={start}>▶ 시작</button>
          : <>
              <button className="timer-btn pause" onClick={stop}>⏸ 정지</button>
              <button className="timer-btn lap" onClick={lap}>🏁 랩</button>
            </>
        }
        <button className="timer-btn reset" onClick={reset}>↺ 초기화</button>
        <button className="timer-btn fs-btn" onClick={toggleFullscreen}>
          {fullscreen ? '✕ 나가기' : '⛶ 전체화면'}
        </button>
      </div>

      {!fullscreen && laps.length > 0 && (
        <div className="sw-laps">
          <div className="sw-laps-title">랩 기록</div>
          {[...laps].reverse().map((lap, i) => {
            const idx = laps.length - i
            const prev = laps[idx - 2] || 0
            return (
              <div key={i} className="sw-lap-item">
                <span className="sw-lap-idx">랩 {idx}</span>
                <span className="sw-lap-split">{formatStopwatch(lap - prev)}</span>
                <span className="sw-lap-total">{formatStopwatch(lap)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── 메인 컴포넌트 ─────────────────────────────────────────────
export default function Timer() {
  const [tab, setTab] = useState('countdown')
  return (
    <div className="timer-page">
      <div className="timer-tabs">
        <button className={`timer-tab${tab === 'countdown' ? ' active' : ''}`} onClick={() => setTab('countdown')}>⏱ 타이머</button>
        <button className={`timer-tab${tab === 'stopwatch' ? ' active' : ''}`} onClick={() => setTab('stopwatch')}>⏲ 스톱워치</button>
      </div>
      {tab === 'countdown' ? <CountdownTimer /> : <Stopwatch />}
    </div>
  )
}
