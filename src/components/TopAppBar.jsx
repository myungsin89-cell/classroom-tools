import React from 'react'
import { Link } from 'react-router-dom'

export default function TopAppBar() {
  return (
    <header className="bg-[#FDFCFB] border-b border-outline-variant flex justify-between items-center px-6 h-16 w-full sticky top-0 z-40">
      <Link to="/" className="flex items-center gap-2 no-underline">
        <span style={{ fontSize: '26px', lineHeight: 1 }}>🧰</span>
        <span className="text-xl font-bold text-primary" style={{ fontFamily: 'Lexend' }}>
          교실도우미
        </span>
      </Link>
      <div className="flex items-center gap-2">
        <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors flex items-center justify-center">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>settings</span>
        </button>
        <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-sm font-bold">
          T
        </div>
      </div>
    </header>
  )
}
