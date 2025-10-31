import { memo, useMemo } from 'react'
import { Handle, Position, NodeToolbar } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { Edit3, Trash2, FileInput } from 'lucide-react'

export type InitialInputsConfig = {
  id: string
  name: string
  outputs: Array<{ name: string; type: 'string' | 'number' | 'boolean' | 'json'; value?: string }>
}

function InitialInputsNode({ id, data, selected }: { id: string; data: any; selected?: boolean }) {
  const selectedNodeId = useEditorStore(s => s.selectedNodeId)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)
  const initialInputs = useEditorStore(s => s.initialInputs)
  const updateInitialInputs = useEditorStore(s => s.updateInitialInputs)
  
  const config = useMemo(() => initialInputs.find(ip => ip.id === id), [initialInputs, id])
  const safeConfig = config ?? { id, name: 'Input Node', outputs: [] }
  const isSelected = selected || selectedNodeId === id

  const onDelete = () => {
    useEditorStore.setState(state => ({
      nodes: state.nodes.filter(n => n.id !== id),
      edges: state.edges.filter(e => e.source !== id && e.target !== id),
      initialInputs: state.initialInputs.filter(ip => ip.id !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    }))
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setSelectedNodeId(id)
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

  return (
    <div
      onClick={handleNodeClick}
      className={`relative rounded-2xl border-2 bg-gradient-to-br from-green-50 to-emerald-50 shadow-xl min-w-[200px] transition-all duration-200 overflow-visible group ${
        isSelected
          ? 'border-green-500 shadow-green-500/20 shadow-2xl scale-105'
          : 'border-green-200 hover:border-green-300 hover:shadow-2xl hover:scale-[1.02]'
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
          className="p-1.5 rounded-lg hover:bg-green-50 transition-colors"
          onMouseDown={handleEdit}
          onClick={handleEdit}
          aria-label={`Edit ${safeConfig.name}`}
        >
          <Edit3 size={14} className="text-green-600" />
        </button>
        <button
          type="button"
          className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
          onMouseDown={handleDelete}
          onClick={handleDelete}
          aria-label={`Delete ${safeConfig.name}`}
        >
          <Trash2 size={14} className="text-red-600" />
        </button>
      </NodeToolbar>

      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-t-2xl px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <FileInput size={16} className="flex-shrink-0" />
          <div className="font-semibold text-sm truncate" title={safeConfig.name}>
            {safeConfig.name}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-2">
        {safeConfig.outputs.length === 0 ? (
          <div className="text-xs text-gray-500 italic">No outputs defined</div>
        ) : (
          <div className="space-y-1">
            {safeConfig.outputs.map((out, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-gray-700 font-medium">{out.name}:</span>
                <span className="text-gray-500">{out.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Output Handles - Right side, centered */}
      {safeConfig.outputs.map((out, idx) => {
        const totalOutputs = safeConfig.outputs.length
        const offset = totalOutputs === 1 ? 0.5 : 0.5 + (idx - (totalOutputs - 1) / 2) * 0.15
        return (
          <div key={`out-wrapper-${out.name}`} className="relative">
            <Handle
              id={out.name}
              type="source"
              position={Position.Right}
              style={{ top: `${offset * 100}%` }}
              className="!w-3.5 !h-3.5 !border-2 !border-white !bg-green-500 hover:!bg-green-600 !shadow-lg hover:!scale-125 transition-all cursor-crosshair !rounded-full !transform !-translate-y-1/2"
              title={`${out.name}: ${out.type}`}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-medium text-gray-700 shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
              {out.name}: {out.type}
            </div>
          </div>
        )
      })}

      {/* Center handle for connections */}
      <Handle
        id="center-source"
        type="source"
        position={Position.Right}
        style={{ top: '50%', visibility: 'hidden' }}
        className="!w-0 !h-0 !transform !-translate-y-1/2"
      />

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -inset-0.5 rounded-2xl bg-green-500/20 blur-sm -z-10 animate-pulse" />
      )}
    </div>
  )
}

export default memo(InitialInputsNode)

