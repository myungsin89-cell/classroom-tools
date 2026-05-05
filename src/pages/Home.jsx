import React from 'react'
import { Link } from 'react-router-dom'

const TOOLS = [
  {
    to: '/seating',
    icon: 'grid_view',
    label: '자리 배치',
    desc: '우리 반 학생들의 자리를\n새롭게 배치합니다.',
    iconBg: 'bg-primary-container',
    iconColor: 'text-on-primary-container',
    hoverBorder: 'hover:border-primary',
  },
  {
    to: '/random-pick',
    icon: 'shuffle',
    label: '랜덤 뽑기',
    desc: '발표자나 도우미를\n공정하게 선정합니다.',
    iconBg: 'bg-secondary-container',
    iconColor: 'text-on-secondary-container',
    hoverBorder: 'hover:border-secondary',
  },
  {
    to: '/random-order',
    icon: 'reorder',
    label: '랜덤 순서',
    desc: '모둠이나 학생들의\n활동 순서를 정합니다.',
    iconBg: 'bg-tertiary-container',
    iconColor: 'text-on-tertiary-container',
    hoverBorder: 'hover:border-tertiary',
  },
  {
    to: '/timer',
    icon: 'timer',
    label: '멀티 타이머',
    desc: '활동 시간을 효율적으로\n관리하고 알림을 줍니다.',
    iconBg: 'bg-error-container',
    iconColor: 'text-on-error-container',
    hoverBorder: 'hover:border-error',
  },
]

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 min-h-[calc(100dvh-4rem)]">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-on-surface mb-2 tracking-tight">
            학급운영 도구함
          </h1>
          <p className="text-sm text-on-surface-variant">
            필요한 도구를 꺼내어 수업을 더 즐겁게 만드세요.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {TOOLS.map(tool => (
            <Link
              key={tool.to}
              to={tool.to}
              className={`bg-surface-container-lowest rounded-2xl px-2 py-5 border-2 border-transparent ${tool.hoverBorder} hover:shadow-md transition-all duration-300 flex flex-col items-center gap-3 group`}
            >
              <div className={`w-12 h-12 rounded-xl ${tool.iconBg} ${tool.iconColor} flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}>
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1", fontSize: '28px' }}
                >
                  {tool.icon}
                </span>
              </div>
              <h2 className="text-sm font-semibold text-on-surface leading-tight">{tool.label}</h2>
            </Link>
          ))}
        </div>

        <div className="mt-6">
          <Link
            to="/students"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all duration-200"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>group</span>
            <span className="text-sm font-medium">학생 관리</span>
          </Link>
        </div>
      </div>

      <footer className="mt-10 opacity-40 hover:opacity-100 transition-opacity">
        <p className="text-xs text-outline">교실도우미 · 학급운영 도구함</p>
      </footer>
    </div>
  )
}
