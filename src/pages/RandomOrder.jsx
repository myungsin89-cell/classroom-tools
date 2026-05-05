import React, { useState, useEffect, useMemo } from 'react'
import { useStudentContext } from '../context/StudentContext'
import './RandomOrder.css'

const STORAGE_KEY = 'ct_random_order_history'

export default function RandomOrder() {
  const { students } = useStudentContext()

  const sortedStudents = useMemo(() => {
    if (!students) return []
    return [...students].sort((a, b) => {
      const na = Number(a.attendanceNumber), nb = Number(b.attendanceNumber)
      if (isNaN(na) && isNaN(nb)) return 0
      if (isNaN(na)) return 1; if (isNaN(nb)) return -1
      return na - nb
    })
  }, [students])

  const [selected, setSelected] = useState(new Set())
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(true)
  const [expandedHistory, setExpandedHistory] = useState(null)
  const [shuffling, setShuffling] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    try { setHistory(saved ? JSON.parse(saved) : []) } catch { setHistory([]) }
    setResult(null); setSelected(new Set())
  }, [])

  const allSelected = sortedStudents.length > 0 && selected.size === sortedStudents.length
  const someSelected = selected.size > 0 && !allSelected

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(sortedStudents.map(s => s.id)))
  }

  const toggleStudent = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleShuffle = () => {
    if (selected.size === 0) return
    setShuffling(true)
    setTimeout(() => {
      const arr = [...sortedStudents.filter(s => selected.has(s.id))]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]]
      }
      setResult(arr); setShuffling(false)
    }, 400)
  }

  const handleSave = () => {
    if (!result) return
    const now = new Date()
    const label = `${now.getFullYear()}.${String(now.getMonth()+1).padStart(2,'0')}.${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
    const record = {
      id: Date.now(), label,
      order: result.map(s => ({ id: s.id, name: s.name, attendanceNumber: s.attendanceNumber, gender: s.gender }))
    }
    const newH = [record, ...history]
    setHistory(newH); localStorage.setItem(STORAGE_KEY, JSON.stringify(newH))
    setSavedFeedback(true)
    setTimeout(() => setSavedFeedback(false), 2000)
  }

  const handleLoadHistory = (record) => {
    setResult(record.order)
    setTimeout(() => document.querySelector('.ro-result-section')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleDeleteHistory = (id, e) => {
    e.stopPropagation()
    const newH = history.filter(h => h.id !== id)
    setHistory(newH); localStorage.setItem(STORAGE_KEY, JSON.stringify(newH))
    if (expandedHistory === id) setExpandedHistory(null)
  }

  const handleClearAll = () => {
    if (!window.confirm('모든 기록을 삭제하시겠습니까?')) return
    setHistory([]); localStorage.setItem(STORAGE_KEY, '[]'); setExpandedHistory(null)
  }

  if (!students || students.length === 0) {
    return (
      <div className="ro-empty">
        <div className="ro-empty-icon">👥</div>
        <p>학생 명단이 없습니다.</p>
        <p className="ro-empty-sub">학생 탭에서 먼저 학생을 추가해주세요.</p>
      </div>
    )
  }

  return (
    <div className="ro-page">
      <div className="ro-section ro-history-section">
        <div className="ro-section-header" onClick={() => setShowHistory(v => !v)}>
          <h2 className="ro-section-title">
            <span>📋</span> 이전 기록
            {history.length > 0 && <span className="ro-badge">{history.length}</span>}
          </h2>
          <div className="ro-header-actions">
            {history.length > 0 && (
              <button className="ro-clear-btn" onClick={(e) => { e.stopPropagation(); handleClearAll() }}>전체 삭제</button>
            )}
            <span className={`ro-toggle-arrow${showHistory ? ' open' : ''}`}>▾</span>
          </div>
        </div>
        {showHistory && (
          <div className="ro-history-list">
            {history.length === 0 ? (
              <p className="ro-history-empty">아직 저장된 기록이 없습니다.</p>
            ) : history.map(record => (
              <div key={record.id} className="ro-history-item">
                <div className="ro-history-item-header" onClick={() => setExpandedHistory(expandedHistory === record.id ? null : record.id)}>
                  <span className="ro-history-label">🍽️ {record.label}</span>
                  <div className="ro-history-actions">
                    <span className="ro-history-count">{record.order.length}명</span>
                    <button className="ro-load-btn" onClick={(e) => { e.stopPropagation(); handleLoadHistory(record) }}>불러오기</button>
                    <button className="ro-delete-btn" onClick={(e) => handleDeleteHistory(record.id, e)}>✕</button>
                    <span className={`ro-toggle-arrow${expandedHistory === record.id ? ' open' : ''}`}>▾</span>
                  </div>
                </div>
                {expandedHistory === record.id && (
                  <div className="ro-history-detail">
                    {record.order.map((s, i) => (
                      <div key={s.id} className="ro-history-row">
                        <span className="ro-rank">{i+1}위</span>
                        <span className="ro-num">{s.attendanceNumber}번</span>
                        <span className="ro-name">{s.name}</span>
                        <span className={`ro-student-gender ro-gender-${s.gender}`}>{s.gender}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ro-section">
        <div className="ro-section-header-static">
          <h2 className="ro-section-title">
            <span>👤</span> 학생 선택
            <span className="ro-badge-neutral">{selected.size}/{sortedStudents.length}명</span>
          </h2>
          <button className={`ro-select-all-btn${allSelected ? ' active' : someSelected ? ' partial' : ''}`} onClick={toggleAll}>
            {allSelected ? '전체 해제' : '전체 선택'}
          </button>
        </div>
        <div className="ro-student-grid">
          {sortedStudents.map(student => (
            <div key={student.id}
              className={`ro-student-card${selected.has(student.id) ? ' selected' : ''} ro-gender-bg-${student.gender}`}
              onClick={() => toggleStudent(student.id)}>
              <div className="ro-student-check">{selected.has(student.id) ? '✓' : ''}</div>
              <div className="ro-student-num">{student.attendanceNumber}번</div>
              <div className="ro-student-name">{student.name}</div>
              <div className={`ro-student-gender ro-gender-${student.gender}`}>{student.gender}</div>
            </div>
          ))}
        </div>
        <div className="ro-shuffle-area">
          <button className={`ro-shuffle-btn${shuffling ? ' shuffling' : ''}`}
            onClick={handleShuffle} disabled={selected.size === 0 || shuffling}>
            {shuffling ? '🔀 섞는 중...' : '🔀 랜덤 순서 정하기'}
          </button>
          {selected.size === 0 && <p className="ro-hint">학생을 한 명 이상 선택해주세요.</p>}
        </div>
      </div>

      {result && (
        <div className="ro-section ro-result-section">
          <div className="ro-section-header-static">
            <h2 className="ro-section-title"><span>🎲</span> 랜덤 순서</h2>
            <button className="ro-save-btn" onClick={handleSave}>
              {savedFeedback ? '✅ 저장됨!' : '💾 기록 저장'}
            </button>
          </div>
          <div className="ro-result-cards">
            {result.map((student, i) => (
              <div key={student.id} className={`ro-result-card ro-gender-bg-${student.gender}`}
                style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="ro-card-order">{i+1}번째</div>
                <div className="ro-card-name">{student.name}</div>
                <div className="ro-card-sub">
                  <span className="ro-card-num">{student.attendanceNumber}번</span>
                  <span className={`ro-card-gender ro-gender-${student.gender}`}>{student.gender}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="ro-reshuffle-area">
            <button className="ro-reshuffle-btn" onClick={handleShuffle} disabled={shuffling}>다시 섞기</button>
          </div>
        </div>
      )}
    </div>
  )
}
