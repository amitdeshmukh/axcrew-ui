import { useRef } from 'react'
import { useEditorStore } from '../store/useEditorStore'
import { generateAgentConfig } from '../codegen/generateAgentConfig'
import { generateProgram } from '../codegen/generateProgram'

export default function Toolbar() {
  const addNode = useEditorStore(s => s.addNode)
  const importConfig = useEditorStore(s => s.importConfig)
  const exportUiConfig = useEditorStore(s => s.exportUiConfig)
  const exportAgentConfig = useEditorStore(s => s.exportAgentConfig)
  const nodes = useEditorStore(s => s.nodes)
  const edges = useEditorStore(s => s.edges)
  const crew = useEditorStore(s => s.crew)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const toggleDark = () => {
    const root = document.documentElement
    if (root.classList.contains('dark')) root.classList.remove('dark')
    else root.classList.add('dark')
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
  }

  return (
    <div className="flex gap-2 items-center">
      <button className="btn-primary" onClick={() => addNode()}>Add Agent</button>
      <button className="btn-secondary" onClick={onImportClick}>Import JSON</button>
      <button className="btn-secondary" onClick={() => download('ax-crew-ui-config.json', exportUiConfig())}>Export Config</button>
      <button className="btn-secondary" onClick={() => download('agentConfig.json', exportAgentConfig())}>Export AgentConfig</button>
      <button className="btn-secondary" onClick={() => {
        const programTs = generateProgram(nodes, edges, crew)
        const agentJson = generateAgentConfig(crew)
        download('program.ts', programTs)
        download('agentConfig.json', agentJson)
      }}>Export Program</button>
      <button className="btn-secondary" onClick={toggleDark} aria-label="Toggle dark mode">Dark Mode</button>
      <input ref={fileRef} className="hidden" type="file" accept="application/json" onChange={onFileChange} />
    </div>
  )
}


