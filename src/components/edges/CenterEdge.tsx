import { BaseEdge, EdgeProps, getBezierPath, getSmoothStepPath, getStraightPath } from 'reactflow'
import { useEditorStore } from '../../store/useEditorStore'
import { X } from 'lucide-react'

// Custom edge that connects center-to-center of nodes with solid line
export function CenterEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
}: EdgeProps) {
  const edges = useEditorStore(s => s.edges)
  
  // Use straight path for solid center-to-center connections
  const [edgePath, labelX, labelY] = getStraightPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  })

  const onEdgeClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    // Delete the edge
    if (id && !id.startsWith('subagent-')) {
      useEditorStore.setState(state => ({
        edges: state.edges.filter(e => e.id !== id)
      }))
    }
  }

  return (
    <>
      <path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {/* Delete button when edge is selected */}
      {selected && id && !id.startsWith('subagent-') && (
        <foreignObject
          x={labelX - 12}
          y={labelY - 12}
          width={24}
          height={24}
          className="pointer-events-all"
        >
          <button
            onClick={onEdgeClick}
            className="w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            title="Delete edge"
          >
            <X size={12} />
          </button>
        </foreignObject>
      )}
    </>
  )
}

