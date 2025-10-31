import { memo, useMemo } from 'react'
import { Handle, Position, NodeToolbar } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { Edit3, Trash2, FileOutput } from 'lucide-react'

export type OutputNodeConfig = {
  id: string
  name: string
  inputs: Array<{ name: string; type: 'string' | 'number' | 'boolean' | 'json' }>
}

function OutputNode({ id, data, selected }: { id: string; data: any; selected?: boolean }) {
  const selectedNodeId = useEditorStore(s => s.selectedNodeId)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)
  const outputNodes = useEditorStore(s => s.outputNodes)
  const updateOutputNode = useEditorStore(s => s.updateOutputNode)
  
  const config = useMemo(() => outputNodes.find(op => op.id === id), [outputNodes, id])
  const safeConfig = config ?? { id, name: 'Output Node', inputs: [] }
  const isSelected = selected || selectedNodeId === id

  const onDelete = () => {
    useEditorStore.setState(state => ({
      nodes: state.nodes.filter(n => n.id !== id),
      edges: state.edges.filter(e => e.source !== id && e.target !== id),
      outputNodes: state.outputNodes.filter(op => op.id !== id),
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
      className={`relative rounded-2xl border-2 bg-gradient-to-br from-purple-50 to-pink-50 shadow-xl min-w-[200px] transition-all duration-200 overflow-visible group ${
        isSelected
          ? 'border-purple-500 shadow-purple-500/20 shadow-2xl scale-105'
          : 'border-purple-200 hover:border-purple-300 hover:shadow-2xl hover:scale-[1.02]'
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
          className="p-1.5 rounded-lg hover:bg-purple-50 transition-colors"
          onMouseDown={handleEdit}
          onClick={handleEdit}
          aria-label={`Edit ${safeConfig.name}`}
        >
          <Edit3 size={14} className="text-purple-600" />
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
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-t-2xl px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <FileOutput size={16} className="flex-shrink-0" />
          <div className="font-semibold text-sm truncate" title={safeConfig.name}>
            {safeConfig.name}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-2">
        {safeConfig.inputs.length === 0 ? (
          <div className="text-xs text-gray-500 italic">No inputs defined</div>
        ) : (
          <div className="space-y-1">
            {safeConfig.inputs.map((inp, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span className="text-gray-700 font-medium">{inp.name}:</span>
                <span className="text-gray-500">{inp.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input Handles - Left side, centered */}
      {safeConfig.inputs.map((inp, idx) => {
        const totalInputs = safeConfig.inputs.length
        const offset = totalInputs === 1 ? 0.5 : 0.5 + (idx - (totalInputs - 1) / 2) * 0.15
        return (
          <div key={`in-wrapper-${inp.name}`} className="relative">
            <Handle
              id={inp.name}
              type="target"
              position={Position.Left}
              style={{ top: `${offset * 100}%` }}
              className="!w-3.5 !h-3.5 !border-2 !border-white !bg-purple-500 hover:!bg-purple-600 !shadow-lg hover:!scale-125 transition-all cursor-crosshair !rounded-full !transform !-translate-y-1/2"
              title={`${inp.name}: ${inp.type}`}
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-medium text-gray-700 shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
              {inp.name}: {inp.type}
            </div>
          </div>
        )
      })}

      {/* Center handle for connections */}
      <Handle
        id="center-target"
        type="target"
        position={Position.Left}
        style={{ top: '50%', visibility: 'hidden' }}
        className="!w-0 !h-0 !transform !-translate-y-1/2"
      />

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -inset-0.5 rounded-2xl bg-purple-500/20 blur-sm -z-10 animate-pulse" />
      )}
    </div>
  )
}

export default memo(OutputNode)

