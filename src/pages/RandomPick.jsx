import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useStudentContext } from '../context/StudentContext'
import './RandomPick.css'

export default function RandomPick() {
  const { students } = useStudentContext()

  const sorted = useMemo(() =>
    [...(students || [])].sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber)),
    [students]
  )

  const [selected, setSelected] = useState(new Set())
  const [pickCount, setPickCount] = useState(1)
  const [picked, setPicked] = useState([])
  const [remaining, setRemaining] = useState([])

  const [showModal, setShowModal] = useState(false)
  const [animPhase, setAnimPhase] = useState('idle') // 'spinning' | 'reveal'
  const [flashStudent, setFlashStudent] = useState(null)
  const [winners, setWinners] = useState([])

  const timeoutRef = useRef(null)

  useEffect(() => {
    if (!students) return
    const allIds = new Set(sorted.map(s => s.id))
    setSelected(allIds)
    setRemaining([...sorted])
    setPicked([])
  }, [students])

  const toggleStudent = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelected(prev =>
      prev.size === sorted.length ? new Set() : new Set(sorted.map(s => s.id))
    )
  }

  const pool = sorted.filter(s => selected.has(s.id) && remaining.some(r => r.id === s.id))
  const allSelected = selected.size === sorted.length

  const handlePick = () => {
    if (pool.length === 0) return
    const count = Math.min(pickCount, pool.length)
    const newWinners = [...pool].sort(() => Math.random() - 0.5).slice(0, count)

    setWinners(newWinners)
    setShowModal(true)
    setAnimPhase('spinning')
    setFlashStudent(pool[0])

    let iteration = 0
    const totalIterations = 28

    const flash = () => {
      if (iteration < totalIterations) {
        setFlashStudent(pool[Math.floor(Math.random() * pool.length)])
        iteration++
        const delay = 60 + Math.pow(iteration / totalIterations, 2) * 360
        timeoutRef.current = setTimeout(flash, delay)
      } else {
        setAnimPhase('reveal')
        setPicked(prev => [...prev, ...newWinners])
        setRemaining(prev => prev.filter(s => !newWinners.some(w => w.id === s.id)))
      }
    }
    timeoutRef.current = setTimeout(flash, 60)
  }

  const reset = () => {
    clearTimeout(timeoutRef.current)
    setRemaining([...sorted.filter(s => selected.has(s.id))])
    setPicked([])
    setShowModal(false)
    setAnimPhase('idle')
  }

  const closeModal = () => {
    setShowModal(false)
    setAnimPhase('idle')
  }

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  if (!students || students.length === 0) {
    return (
      <div className="rp-empty">
        <div className="rp-empty-icon">🎯</div>
        <p>학생 명단이 없습니다.</p>
        <p className="rp-empty-sub">학생 탭에서 먼저 학생을 추가해주세요.</p>
      </div>
    )
  }

  return (
    <div className="rp-page">
      {/* 학생 선택 */}
      <div className="rp-section">
        <div className="rp-section-header">
          <h2 className="rp-section-title">👥 학생 선택</h2>
          <div className="rp-header-right">
            <span className="rp-badge">{selected.size}/{sorted.length}명</span>
            <button className="rp-toggle-all-btn" onClick={toggleAll}>
              {allSelected ? '전체 해제' : '전체 선택'}
            </button>
          </div>
        </div>
        <div className="rp-student-grid">
          {sorted.map(s => {
            const isPicked = picked.some(p => p.id === s.id)
            const isSelected = selected.has(s.id)
            return (
              <button
                key={s.id}
                className={`rp-student-card rp-gender-${s.gender}${isSelected ? ' selected' : ''}${isPicked ? ' picked' : ''}`}
                onClick={() => !isPicked && toggleStudent(s.id)}
                disabled={isPicked}
              >
                {isPicked && <span className="rp-card-check">✓</span>}
                <span className="rp-card-num">{s.attendanceNumber}</span>
                <span className="rp-card-name">{s.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 설정 + 뽑기 */}
      <div className="rp-section rp-action-section">
        <div className="rp-pick-count-row">
          <span className="rp-pick-label">몇 명 뽑을까요?</span>
          <div className="rp-count-btns">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                className={`rp-count-btn${pickCount === n ? ' active' : ''}`}
                onClick={() => setPickCount(n)}
                disabled={n > pool.length}
              >{n}명</button>
            ))}
          </div>
        </div>
        <div className="rp-status-row">
          <span className="rp-pool-info">뽑기 대상 <strong>{pool.length}명</strong></span>
          {picked.length > 0 && (
            <button className="rp-reset-link" onClick={reset}>🔄 초기화</button>
          )}
        </div>
        <button
          className="rp-pick-btn"
          onClick={handlePick}
          disabled={pool.length === 0}
        >
          {pool.length === 0 ? '모두 뽑았습니다 · 초기화하세요' : `🎯 ${pickCount}명 뽑기!`}
        </button>
      </div>

      {/* 뽑힌 목록 */}
      {picked.length > 0 && (
        <div className="rp-section">
          <div className="rp-section-header">
            <h2 className="rp-section-title">🏆 뽑힌 학생</h2>
            <span className="rp-badge">{picked.length}명</span>
          </div>
          <div className="rp-picked-list">
            {picked.map((s, i) => (
              <div key={s.id} className={`rp-picked-item rp-gender-${s.gender}`}>
                <span className="rp-picked-order">{i + 1}</span>
                <span className="rp-picked-name">{s.name}</span>
                <span className="rp-picked-info">{s.attendanceNumber}번 · {s.gender}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 뽑기 애니메이션 모달 */}
      {showModal && (
        <div className="rp-modal-overlay" onClick={animPhase === 'reveal' ? closeModal : undefined}>
          <div className="rp-modal" onClick={e => e.stopPropagation()}>
            {animPhase === 'spinning' && flashStudent && (
              <div className="rp-spinning">
                <div className="rp-spinning-label">🎲 뽑는 중...</div>
                <div key={flashStudent.id + Math.random()} className="rp-flash-name">
                  {flashStudent.name}
                </div>
                <div className="rp-flash-sub">{flashStudent.attendanceNumber}번</div>
              </div>
            )}
            {animPhase === 'reveal' && (
              <div className="rp-reveal">
                <div className="rp-reveal-emoji">🎉</div>
                <div className="rp-reveal-label">당첨!</div>
                <div className="rp-winners">
                  {winners.map((w, i) => (
                    <div
                      key={w.id}
                      className={`rp-winner-card rp-gender-${w.gender}`}
                      style={{ animationDelay: `${i * 0.12}s` }}
                    >
                      <span className="rp-winner-name">{w.name}</span>
                      <span className="rp-winner-sub">{w.attendanceNumber}번 · {w.gender}</span>
                    </div>
                  ))}
                </div>
                <button className="rp-modal-close" onClick={closeModal}>확인</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
