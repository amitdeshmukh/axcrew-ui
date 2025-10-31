import { useRef, useState } from 'react'
import { useEditorStore } from '../store/useEditorStore'
import { generateAgentConfig } from '../codegen/generateAgentConfig'
import { generateProgram } from '../codegen/generateProgram'
import {
  Plus,
  Upload,
  Download,
  Code,
  FileJson,
  Moon,
  Sun,
  ChevronDown,
  Users,
  FileInput,
  FileOutput,
} from 'lucide-react'

export default function Toolbar() {
  const addNode = useEditorStore(s => s.addNode)
  const addInitialInputsNode = useEditorStore(s => s.addInitialInputsNode)
  const addOutputNode = useEditorStore(s => s.addOutputNode)
  const importConfig = useEditorStore(s => s.importConfig)
  const exportUiConfig = useEditorStore(s => s.exportUiConfig)
  const exportAgentConfig = useEditorStore(s => s.exportAgentConfig)
  const nodes = useEditorStore(s => s.nodes)
  const edges = useEditorStore(s => s.edges)
  const crew = useEditorStore(s => s.crew)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggleDark = () => {
    const root = document.documentElement
    const newDarkState = !root.classList.contains('dark')
    if (newDarkState) root.classList.add('dark')
    else root.classList.remove('dark')
    setIsDark(newDarkState)
  }

  const onImportClick = () => fileRef.current?.click()
  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      importConfig(json)
    } catch (e) {
      alert('Failed to import JSON: ' + (e as Error).message)
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const download = (name: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setExportMenuOpen(false)
  }

  const handleExportProgram = () => {
    const initialInputs = useEditorStore.getState().initialInputs
    const outputNodes = useEditorStore.getState().outputNodes
    const programTs = generateProgram(nodes, edges, crew, initialInputs, outputNodes)
    const agentJson = generateAgentConfig(crew)
    download('program.ts', programTs)
    download('agentConfig.json', agentJson)
  }

  return (
    <div className="flex gap-2 items-center">
      {/* Add Menu Dropdown */}
      <div className="relative">
        <button
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-lg font-medium text-sm shadow-lg shadow-brand-500/30 hover:shadow-xl hover:shadow-brand-500/40 hover:scale-105 transition-all duration-200"
          onClick={() => setAddMenuOpen(!addMenuOpen)}
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add</span>
          <ChevronDown size={14} className={`transition-transform ${addMenuOpen ? 'rotate-180' : ''}`} />
        </button>

        {addMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setAddMenuOpen(false)}
            />
            <div className="absolute left-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-20 py-2">
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => {
                  addNode()
                  setAddMenuOpen(false)
                }}
              >
                <Users size={16} className="text-brand-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">Agent</span>
                  <span className="text-xs text-gray-500">Add a new agent</span>
                </div>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-1"
                onClick={() => {
                  addInitialInputsNode()
                  setAddMenuOpen(false)
                }}
              >
                <FileInput size={16} className="text-green-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">Input Node</span>
                  <span className="text-xs text-gray-500">Add initial data inputs</span>
                </div>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-1"
                onClick={() => {
                  addOutputNode()
                  setAddMenuOpen(false)
                }}
              >
                <FileOutput size={16} className="text-purple-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">Output Node</span>
                  <span className="text-xs text-gray-500">Collect agent outputs</span>
                </div>
              </button>
            </div>
          </>
        )}
      </div>

      <div className="h-6 w-px bg-gray-300"></div>

      {/* Import */}
      <button
        className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-medium text-sm shadow-sm hover:shadow-md hover:bg-gray-50 transition-all duration-200"
        onClick={onImportClick}
        title="Import configuration"
      >
        <Upload size={16} />
        <span className="hidden md:inline">Import</span>
      </button>

      {/* Export Menu */}
      <div className="relative">
        <button
          className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-medium text-sm shadow-sm hover:shadow-md hover:bg-gray-50 transition-all duration-200"
          onClick={() => setExportMenuOpen(!exportMenuOpen)}
        >
          <Download size={16} />
          <span className="hidden md:inline">Export</span>
          <ChevronDown size={14} className={`transition-transform ${exportMenuOpen ? 'rotate-180' : ''}`} />
        </button>

        {exportMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setExportMenuOpen(false)}
            />
            <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-20 py-2">
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => download('ax-crew-ui-config.json', exportUiConfig())}
              >
                <FileJson size={16} className="text-blue-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">UI Config</span>
                  <span className="text-xs text-gray-500">Full workflow state</span>
                </div>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => download('agentConfig.json', exportAgentConfig())}
              >
                <FileJson size={16} className="text-green-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">Agent Config</span>
                  <span className="text-xs text-gray-500">Canonical format</span>
                </div>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-1"
                onClick={handleExportProgram}
              >
                <Code size={16} className="text-purple-500" />
                <div className="flex flex-col items-start">
                  <span className="font-medium">Export Program</span>
                  <span className="text-xs text-gray-500">Code + Config</span>
                </div>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Dark Mode Toggle */}
      <button
        className="p-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-sm hover:shadow-md transition-all duration-200"
        onClick={toggleDark}
        aria-label="Toggle dark mode"
        title="Toggle dark mode"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <input ref={fileRef} className="hidden" type="file" accept="application/json" onChange={onFileChange} />
    </div>
  )
}


