import { memo, useMemo } from 'react'
import { Handle, Position, NodeToolbar } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { parseSignature } from '../utils/signature'
import { Edit3, Copy, Trash2 } from 'lucide-react'

function AgentNode({ id }: { id: string }) {
  const crew = useEditorStore(s => s.crew)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)
  const agent = useMemo(() => crew.find(a => a.id === id), [crew, id])
  const sig = parseSignature(agent?.signature || '')

  const safeAgent = agent ?? { id, name: 'Agent', description: '', signature: 'input:string -> output:string' }

  const addNode = useEditorStore(s => s.addNode)
  const onDuplicate = () => {
    const a = crew.find(x => x.id === id)
    if (!a) return
    addNode({ ...a, name: `${a.name} Copy` })
  }
  const onDelete = () => {
    useEditorStore.setState(state => ({
      nodes: state.nodes.filter(n => n.id !== id),
      edges: state.edges.filter(e => e.source !== id && e.target !== id),
      crew: state.crew.filter(a => a.id !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    }))
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setSelectedNodeId(id)
  }

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onDuplicate()
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onDelete()
  }

  return (
    <div className="relative rounded-xl border bg-white shadow-card min-w-[240px] overflow-visible">
      <NodeToolbar isVisible position={Position.Top} align="end" className="bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow rounded-md px-1.5 py-1">
        <button type="button" className="p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
          onMouseDown={handleEdit} onClick={handleEdit} aria-label={`Edit ${safeAgent.name}`}>
          <Edit3 size={12} className="text-gray-700 dark:text-gray-200" />
        </button>
        <button type="button" className="p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
          onMouseDown={handleDuplicate} onClick={handleDuplicate} aria-label={`Duplicate ${safeAgent.name}`}>
          <Copy size={12} className="text-gray-700 dark:text-gray-200" />
        </button>
        <button type="button" className="p-0.5 rounded hover:bg-red-50 dark:hover:bg-red-900/30"
          onMouseDown={handleDelete} onClick={handleDelete} aria-label={`Delete ${safeAgent.name}`}>
          <Trash2 size={12} className="text-red-600" />
        </button>
      </NodeToolbar>
      <div className="px-2 py-1 border-b flex items-center justify-between select-none cursor-default">
        <div className="font-medium text-xs truncate" title={safeAgent.name}>{safeAgent.name}</div>
      </div>
      <div className="px-3 py-2 text-xs text-gray-600">
        <div className="truncate" title={safeAgent.description}>{safeAgent.description}</div>
      </div>

      {sig.inputs.map((inp) => (
        <Handle key={`in-${inp}`} id={inp} type="target" position={Position.Left} className="!w-2 !h-2 !bg-brand-500" />
      ))}
      {sig.outputs.map((out) => (
        <Handle key={`out-${out}`} id={out} type="source" position={Position.Right} className="!w-2 !h-2 !bg-brand-500" />
      ))}
    </div>
  )
}

export default memo(AgentNode)


