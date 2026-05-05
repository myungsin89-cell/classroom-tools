import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StudentProvider } from './context/StudentContext'
import TopAppBar from './components/TopAppBar'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import SeatingChart from './pages/SeatingChart'
import RandomOrder from './pages/RandomOrder'
import RandomPick from './pages/RandomPick'
import Timer from './pages/Timer'
import StudentManager from './pages/StudentManager'
import './App.css'

function AppShell() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <TopAppBar />
      <main className={`flex-1 overflow-y-auto overflow-x-hidden${isHome ? '' : ' pb-16'}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/seating" element={<SeatingChart />} />
          <Route path="/random-order" element={<RandomOrder />} />
          <Route path="/random-pick" element={<RandomPick />} />
          <Route path="/timer" element={<Timer />} />
          <Route path="/students" element={<StudentManager />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isHome && <BottomNav />}
    </div>
  )
}

export default function App() {
  return (
    <StudentProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </StudentProvider>
  )
}
