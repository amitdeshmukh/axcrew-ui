import { useState } from 'react'
import Toolbar from './Toolbar'

export default function Layout({ left, center, right }: { left?: React.ReactNode; center?: React.ReactNode; right?: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
    <div className="h-full grid grid-rows-[auto_1fr] bg-gray-50">
      <header className="bg-white border-b shadow-soft px-4 md:px-6 py-3 md:py-4 flex items-center justify-between" role="banner">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-brand-500 text-white grid place-items-center font-semibold">Ax</div>
            <h1 className="text-lg md:text-xl font-semibold text-gray-900">AxCrew UI</h1>
          </div>
          <button
            className="md:hidden btn-secondary text-xs"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarOpen(v => !v)}
          >Sidebar</button>
        </div>
        <Toolbar />
      </header>
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_360px] gap-3 md:gap-4 p-3 md:p-4" role="main">
        <aside className="order-2 md:order-none group" aria-label="Left panel">
          <div className="surface p-2 transition-[width] duration-200 w-10 md:w-10 group-hover:w-72 overflow-hidden">{left}</div>
        </aside>
        <main className="order-1 md:order-none" aria-label="Canvas area">
          <div className="surface p-0 overflow-hidden">{center}</div>
        </main>
        <aside className={`order-3 md:order-none ${sidebarOpen ? '' : 'hidden'} md:block`} aria-label="Editor sidebar">
          <div className="surface p-3 md:p-4">{right}</div>
        </aside>
      </div>
    </div>
  )
}


