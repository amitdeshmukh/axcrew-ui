import { useEditorStore } from '../store/useEditorStore'

export default function LeftPanel() {
  const crew = useEditorStore(s => s.crew)
  const selected = useEditorStore(s => s.selectedNodeId)
  const setSelected = useEditorStore(s => s.setSelectedNodeId)

  if (!crew.length) {
    return (
      <div className="text-sm text-gray-600">
        Project scaffolded. Add an agent to begin.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-gray-500">Agents</div>
      <ul className="space-y-1">
        {crew.map(a => (
          <li key={a.id}>
            <button
              className={`w-full text-left px-2 py-1.5 rounded border ${selected === a.id ? 'bg-brand-50 border-brand-300 text-brand-800' : 'border-gray-200 hover:bg-gray-50'}`}
              onClick={() => setSelected(a.id)}
              aria-label={`Select ${a.name}`}
            >
              <div className="text-sm font-medium truncate">{a.name}</div>
              <div className="text-[11px] text-gray-500 truncate">{a.provider || 'provider'}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}


