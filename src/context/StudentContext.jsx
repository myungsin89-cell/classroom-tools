import React, { createContext, useContext, useState, useEffect } from 'react'
import { getAllData, saveData, deleteData, STORES } from '../db/indexedDB'

const StudentContext = createContext()

export const StudentProvider = ({ children }) => {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllData(STORES.STUDENTS).then(data => {
      setStudents((data || []).sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber)))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const addStudent = async (student) => {
    const newStudent = {
      ...student,
      id: `student_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    }
    await saveData(STORES.STUDENTS, newStudent)
    setStudents(prev => [...prev, newStudent].sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber)))
    return newStudent
  }

  const updateStudent = async (student) => {
    await saveData(STORES.STUDENTS, student)
    setStudents(prev =>
      prev.map(s => s.id === student.id ? student : s)
        .sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber))
    )
  }

  const removeStudent = async (id) => {
    await deleteData(STORES.STUDENTS, id)
    setStudents(prev => prev.filter(s => s.id !== id))
  }

  const replaceAllStudents = async (newStudents) => {
    // delete all then add new list
    const current = await getAllData(STORES.STUDENTS)
    for (const s of current) await deleteData(STORES.STUDENTS, s.id)
    for (const s of newStudents) await saveData(STORES.STUDENTS, s)
    setStudents([...newStudents].sort((a, b) => Number(a.attendanceNumber) - Number(b.attendanceNumber)))
  }

  return (
    <StudentContext.Provider value={{ students, loading, setStudents, addStudent, updateStudent, removeStudent, replaceAllStudents }}>
      {children}
    </StudentContext.Provider>
  )
}

// 기존 학급일지와 동일한 훅 이름으로 노출 (SeatingChart 호환)
export const useStudentContext = () => useContext(StudentContext)
export const useStudents = () => useContext(StudentContext)
