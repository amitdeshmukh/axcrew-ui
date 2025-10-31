import { useState } from 'react'
import Toolbar from './Toolbar'
import { useEditorStore } from '../store/useEditorStore'
import { Users, Menu } from 'lucide-react'

export default function Layout({ left, center, right }: { left?: React.ReactNode; center?: React.ReactNode; right?: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const crew = useEditorStore(s => s.crew)
  const nodes = useEditorStore(s => s.nodes)
  const edges = useEditorStore(s => s.edges)
  
  return (
    <div className="h-full grid grid-rows-[auto_1fr] bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <header className="relative bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-lg px-4 md:px-6 py-3.5 md:py-4" role="banner">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Logo & Title */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white grid place-items-center font-bold text-sm shadow-lg shadow-brand-500/30">
                  Ax
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">AxCrew</h1>
                <p className="text-[10px] text-gray-500 font-medium">Visual Agent Builder</p>
              </div>
            </div>
            
            {/* Stats */}
            <div className="hidden lg:flex items-center gap-4 pl-4 border-l border-gray-200">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-gray-400" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-900">{crew.length}</span>
                  <span className="text-[10px] text-gray-500">Agents</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-500"></div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-900">{nodes.length}</span>
                  <span className="text-[10px] text-gray-500">Nodes</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-900">{edges.length}</span>
                  <span className="text-[10px] text-gray-500">Connections</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Toolbar */}
          <div className="flex items-center gap-3 flex-1 justify-end min-w-0">
            <Toolbar />
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen(v => !v)}
            >
              <Menu size={18} className="text-gray-600" />
            </button>
          </div>
        </div>
        
        {/* Subtle gradient accent */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/20 to-transparent"></div>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_360px] gap-3 md:gap-4 p-3 md:p-4" role="main">
        <aside className="order-2 md:order-none group hidden md:block" aria-label="Left panel">
          <div className="surface p-2 transition-[width] duration-200 w-10 group-hover:w-72 overflow-hidden">{left}</div>
        </aside>
        <main className="order-1 md:order-none min-h-0" aria-label="Canvas area">
          <div className="surface p-0 overflow-hidden h-full">{center}</div>
        </main>
        <aside className={`order-3 md:order-none ${sidebarOpen ? 'block' : 'hidden'} md:block overflow-y-auto max-h-[calc(100vh-120px)]`} aria-label="Editor sidebar">
          <div className="surface p-3 md:p-4">{right}</div>
        </aside>
      </div>
    </div>
  )
}


