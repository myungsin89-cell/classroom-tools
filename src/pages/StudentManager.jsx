import React, { useState } from 'react'
import { useStudentContext } from '../context/StudentContext'
import './StudentManager.css'

export default function StudentManager() {
  const { students, addStudent, updateStudent, removeStudent, replaceAllStudents } = useStudentContext()
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ attendanceNumber: '', name: '', gender: '남' })
  const [bulkText, setBulkText] = useState('')
  const [showBulk, setShowBulk] = useState(false)
  const [error, setError] = useState('')

  const sorted = [...students].sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber))

  const resetForm = () => {
    setForm({ attendanceNumber: '', name: '', gender: '남' })
    setEditingId(null); setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('이름을 입력해주세요.'); return }
    if (!form.attendanceNumber) { setError('번호를 입력해주세요.'); return }
    const num = Number(form.attendanceNumber)
    if (isNaN(num) || num < 1) { setError('올바른 번호를 입력해주세요.'); return }

    if (editingId) {
      await updateStudent({ ...students.find(s => s.id === editingId), ...form, attendanceNumber: num })
    } else {
      const dup = students.find(s => Number(s.attendanceNumber) === num)
      if (dup) { setError(`${num}번은 이미 등록된 번호입니다.`); return }
      await addStudent({ ...form, attendanceNumber: num })
    }
    resetForm()
  }

  const handleEdit = (student) => {
    setEditingId(student.id)
    setForm({ attendanceNumber: String(student.attendanceNumber), name: student.name, gender: student.gender || '남' })
    setError('')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('이 학생을 삭제하시겠습니까?')) return
    await removeStudent(id)
    if (editingId === id) resetForm()
  }

  const handleDeleteAll = async () => {
    if (!window.confirm(`학생 ${students.length}명을 모두 삭제하시겠습니까?`)) return
    await replaceAllStudents([])
    resetForm()
  }

  // 일괄 입력: "번호 이름 성별" 줄바꿈 형식
  const handleBulkImport = async () => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean)
    const newStudents = []
    const errors = []

    lines.forEach((line, i) => {
      const parts = line.split(/\s+/)
      if (parts.length < 2) { errors.push(`줄 ${i+1}: 형식 오류`); return }
      const num = Number(parts[0])
      if (isNaN(num) || num < 1) { errors.push(`줄 ${i+1}: 번호 오류`); return }
      const name = parts[1]
      const gender = parts[2] === '여' ? '여' : '남'
      newStudents.push({
        id: `student_${Date.now()}_${i}_${Math.random().toString(36).slice(2,6)}`,
        attendanceNumber: num, name, gender
      })
    })

    if (errors.length > 0) { alert('오류:\n' + errors.join('\n')); return }
    if (!window.confirm(`${newStudents.length}명을 일괄 등록합니다. 기존 학생 목록은 삭제됩니다.`)) return
    await replaceAllStudents(newStudents)
    setBulkText(''); setShowBulk(false)
  }

  return (
    <div className="sm-page">
      <div className="sm-header">
        <h1 className="sm-title">👥 학생 관리</h1>
        <span className="sm-count">{students.length}명</span>
      </div>

      {/* 추가/수정 폼 */}
      <form className="sm-form" onSubmit={handleSubmit}>
        <div className="sm-form-row">
          <input className="sm-input sm-input-num" type="number" min="1" max="99"
            placeholder="번호" value={form.attendanceNumber}
            onChange={e => setForm(f => ({ ...f, attendanceNumber: e.target.value }))} />
          <input className="sm-input sm-input-name" type="text"
            placeholder="이름" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="sm-gender-btns">
            {['남', '여'].map(g => (
              <button key={g} type="button"
                className={`sm-gender-btn${form.gender === g ? ` active-${g}` : ''}`}
                onClick={() => setForm(f => ({ ...f, gender: g }))}>
                {g}
              </button>
            ))}
          </div>
          <button className="sm-submit-btn" type="submit">
            {editingId ? '수정' : '추가'}
          </button>
          {editingId && <button type="button" className="sm-cancel-btn" onClick={resetForm}>취소</button>}
        </div>
        {error && <p className="sm-error">{error}</p>}
      </form>

      {/* 일괄 입력 */}
      <div className="sm-bulk-area">
        <button className="sm-bulk-toggle" onClick={() => setShowBulk(v => !v)}>
          {showBulk ? '▲ 일괄 입력 닫기' : '▼ 일괄 입력 (여러 명 한번에)'}
        </button>
        {showBulk && (
          <div className="sm-bulk-inner">
            <p className="sm-bulk-hint">한 줄에 한 명씩: <code>번호 이름 성별</code> (예: <code>1 김철수 남</code>)</p>
            <textarea className="sm-bulk-textarea" rows={8}
              placeholder={'1 김철수 남\n2 이영희 여\n3 박민준 남'}
              value={bulkText} onChange={e => setBulkText(e.target.value)} />
            <button className="sm-bulk-btn" onClick={handleBulkImport}>일괄 등록</button>
          </div>
        )}
      </div>

      {/* 학생 목록 */}
      {sorted.length === 0 ? (
        <div className="sm-empty">
          <div className="sm-empty-icon">📋</div>
          <p>등록된 학생이 없습니다.</p>
        </div>
      ) : (
        <>
          <div className="sm-list">
            {sorted.map(student => (
              <div key={student.id} className={`sm-row${editingId === student.id ? ' editing' : ''}`}>
                <span className={`sm-num sm-gender-${student.gender}`}>{student.attendanceNumber}</span>
                <span className="sm-name">{student.name}</span>
                <span className={`sm-badge sm-gender-badge-${student.gender}`}>{student.gender}</span>
                <div className="sm-actions">
                  <button className="sm-edit-btn" onClick={() => handleEdit(student)}>수정</button>
                  <button className="sm-del-btn" onClick={() => handleDelete(student.id)}>삭제</button>
                </div>
              </div>
            ))}
          </div>
          <button className="sm-delete-all-btn" onClick={handleDeleteAll}>전체 삭제</button>
        </>
      )}
    </div>
  )
}
