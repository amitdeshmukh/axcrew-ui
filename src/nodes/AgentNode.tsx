import { memo, useMemo } from 'react'
import { Handle, Position, NodeToolbar } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { parseSignature } from '../utils/signature'
import { Edit3, Copy, Trash2, ArrowRight, ArrowLeft, Cpu, Sparkles } from 'lucide-react'

function AgentNode({ id, data, selected }: { id: string; data: any; selected?: boolean }) {
  const crew = useEditorStore(s => s.crew)
  const selectedNodeId = useEditorStore(s => s.selectedNodeId)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)
  const agent = useMemo(() => crew.find(a => a.id === id), [crew, id])
  const sig = parseSignature(agent?.signature || '')

  const safeAgent = agent ?? { id, name: 'Agent', description: '', signature: 'input:string -> output:string', provider: '', ai: { model: '' } }
  const isSelected = selected || selectedNodeId === id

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

  const handleNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedNodeId(id)
  }

  const providerBadgeColor = useMemo(() => {
    const provider = safeAgent.provider?.toLowerCase() || ''
    const colors: Record<string, string> = {
      'google-gemini': 'bg-gradient-to-r from-blue-500 to-purple-600',
      'openai': 'bg-gradient-to-r from-green-500 to-emerald-600',
      'anthropic': 'bg-gradient-to-r from-orange-500 to-red-600',
      'azure-openai': 'bg-gradient-to-r from-blue-600 to-cyan-600',
      'mistral': 'bg-gradient-to-r from-purple-500 to-pink-600',
    }
    return colors[provider] || 'bg-gradient-to-r from-gray-500 to-gray-600'
  }, [safeAgent.provider])

  return (
    <div
      onClick={handleNodeClick}
      className={`relative rounded-2xl border-2 bg-white shadow-xl min-w-[280px] transition-all duration-200 overflow-visible group ${
        isSelected
          ? 'border-brand-500 shadow-brand-500/20 shadow-2xl scale-105'
          : 'border-gray-200 hover:border-brand-300 hover:shadow-2xl hover:scale-[1.02]'
      }`}
    >
      <NodeToolbar
        isVisible={isSelected}
        position={Position.Top}
        align="end"
        className="!bg-white/98 backdrop-blur-sm !border !border-gray-200 !shadow-xl !rounded-xl px-2 py-1.5 gap-1"
      >
        <button
          type="button"
          className="p-1.5 rounded-lg hover:bg-brand-50 transition-colors"
          onMouseDown={handleEdit}
          onClick={handleEdit}
          aria-label={`Edit ${safeAgent.name}`}
        >
          <Edit3 size={14} className="text-brand-600" />
        </button>
        <button
          type="button"
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          onMouseDown={handleDuplicate}
          onClick={handleDuplicate}
          aria-label={`Duplicate ${safeAgent.name}`}
        >
          <Copy size={14} className="text-gray-600" />
        </button>
        <button
          type="button"
          className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
          onMouseDown={handleDelete}
          onClick={handleDelete}
          aria-label={`Delete ${safeAgent.name}`}
        >
          <Trash2 size={14} className="text-red-600" />
        </button>
      </NodeToolbar>

      {/* Header with gradient */}
      <div className={`${providerBadgeColor} rounded-t-2xl px-4 py-3 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Sparkles size={16} className="flex-shrink-0" />
            <div className="font-semibold text-sm truncate" title={safeAgent.name}>
              {safeAgent.name}
            </div>
          </div>
          {safeAgent.provider && (
            <div className="text-[10px] font-medium px-2 py-0.5 bg-white/20 rounded-full backdrop-blur-sm flex-shrink-0">
              {safeAgent.provider.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-3">
        {/* Description */}
        {safeAgent.description && (
          <div className="text-xs text-gray-600 line-clamp-2" title={safeAgent.description}>
            {safeAgent.description}
          </div>
        )}

        {/* Model Info */}
        {safeAgent.ai?.model && (
          <div className="flex items-center gap-2 text-xs">
            <Cpu size={12} className="text-gray-400" />
            <span className="text-gray-700 font-medium">{safeAgent.ai.model}</span>
            {safeAgent.ai.temperature !== undefined && (
              <span className="text-gray-500">· {safeAgent.ai.temperature} temp</span>
            )}
          </div>
        )}

        {/* Signature Summary */}
        <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <ArrowLeft size={10} className="text-gray-400" />
            <span className="font-medium">{sig.inputs.length}</span>
            <span>inputs</span>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200" />
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <ArrowRight size={10} className="text-gray-400" />
            <span className="font-medium">{sig.outputs.length}</span>
            <span>outputs</span>
          </div>
        </div>
      </div>

      {/* Input Handles with Labels - Left side, centered vertically */}
      {sig.inputs.map((inp, idx) => {
        // For single input, center it. For multiple, distribute but keep centered cluster
        const totalInputs = sig.inputs.length
        const offset = totalInputs === 1 ? 0.5 : 0.5 + (idx - (totalInputs - 1) / 2) * 0.15
        return (
          <div key={`in-wrapper-${inp.name}`} className="relative">
            <Handle
              id={inp.name}
              type="target"
              position={Position.Left}
              style={{ top: `${offset * 100}%` }}
              className="!w-3.5 !h-3.5 !border-2 !border-white !bg-brand-500 hover:!bg-brand-600 !shadow-lg hover:!scale-125 transition-all cursor-crosshair !rounded-full !transform !-translate-y-1/2"
              title={`${inp.name}: ${inp.type}`}
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-medium text-gray-700 shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
              {inp.name}: {inp.type}
            </div>
          </div>
        )
      })}

      {/* Output Handles with Labels - Right side, centered vertically */}
      {sig.outputs.map((out, idx) => {
        // For single output, center it. For multiple, distribute but keep centered cluster
        const totalOutputs = sig.outputs.length
        const offset = totalOutputs === 1 ? 0.5 : 0.5 + (idx - (totalOutputs - 1) / 2) * 0.15
        return (
          <div key={`out-wrapper-${out.name}`} className="relative">
            <Handle
              id={out.name}
              type="source"
              position={Position.Right}
              style={{ top: `${offset * 100}%` }}
              className="!w-3.5 !h-3.5 !border-2 !border-white !bg-brand-500 hover:!bg-brand-600 !shadow-lg hover:!scale-125 transition-all cursor-crosshair !rounded-full !transform !-translate-y-1/2"
              title={`${out.name}: ${out.type}`}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-medium text-gray-700 shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
              {out.name}: {out.type}
            </div>
          </div>
        )
      })}

      {/* Center handles for sub-agent connections (hidden but connectable) */}
      <Handle
        id="center-source"
        type="source"
        position={Position.Right}
        style={{ top: '50%', visibility: 'hidden' }}
        className="!w-0 !h-0 !transform !-translate-y-1/2"
      />
      <Handle
        id="center-target"
        type="target"
        position={Position.Left}
        style={{ top: '50%', visibility: 'hidden' }}
        className="!w-0 !h-0 !transform !-translate-y-1/2"
      />

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -inset-0.5 rounded-2xl bg-brand-500/20 blur-sm -z-10 animate-pulse" />
      )}
    </div>
  )
}

export default memo(AgentNode)


