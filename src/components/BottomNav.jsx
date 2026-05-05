import React from 'react'
import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const NAV = [
  { to: '/seating',      icon: 'grid_view', label: '자리배치' },
  { to: '/random-order', icon: 'reorder',   label: '랜덤순서' },
  { to: '/random-pick',  icon: 'shuffle',   label: '랜덤뽑기' },
  { to: '/timer',        icon: 'timer',     label: '타이머'   },
  { to: '/students',     icon: 'group',     label: '학생'     },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {NAV.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `bn-item${isActive ? ' active' : ''}`}
        >
          {({ isActive }) => (
            <>
              <span
                className="material-symbols-outlined bn-icon"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              <span className="bn-label">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
