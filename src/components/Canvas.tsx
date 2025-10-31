import React, { useCallback, useMemo, useEffect, useRef } from 'react'
import ReactFlow, { Background, Controls, ReactFlowInstance, ConnectionLineType, MarkerType } from 'reactflow'
import 'reactflow/dist/style.css'
import { useEditorStore } from '../store/useEditorStore'
import AgentNode from '../nodes/AgentNode'
import InitialInputsNode from '../nodes/InitialInputsNode'
import OutputNode from '../nodes/OutputNode'
import { isValidConnection } from '../utils/reactflow'
import { CenterEdge } from './edges/CenterEdge'

function showToast(message: string, type: 'error' | 'success' = 'error') {
  const toast = document.createElement('div')
  toast.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-lg ${
    type === 'error' ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-green-100 text-green-800 border border-green-300'
  }`
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => {
    toast.remove()
  }, 3000)
}

function CanvasInner({ rfInstance }: { rfInstance: React.RefObject<ReactFlowInstance> }) {
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't delete if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }
      
      if (e.key === 'Delete' || e.key === 'Backspace') {
        // React Flow will handle edge deletion automatically via onEdgesChange
        // We only need to handle node deletion here
        // If a node is selected in our store, delete it
        // Otherwise, let React Flow handle edge deletion
        const state = useEditorStore.getState()
        const selected = state.selectedNodeId
        
        if (selected) {
          // Only delete node if no edge is likely selected
          // React Flow handles edge deletion via onEdgesChange automatically
          // We use a small delay to check if React Flow processed an edge deletion first
          setTimeout(() => {
            // After a brief delay, if node is still selected, delete it
            const currentState = useEditorStore.getState()
            if (currentState.selectedNodeId === selected) {
              // No edge was deleted, so delete the node
              useEditorStore.setState(s => {
                const newNodes = s.nodes.filter(n => n.id !== selected)
                const newEdges = s.edges.filter(e => e.source !== selected && e.target !== selected)
                return {
                  nodes: newNodes,
                  edges: newEdges,
                  crew: s.crew.filter(a => a.id !== selected),
                  initialInputs: s.initialInputs.filter(ip => ip.id !== selected),
                  outputNodes: s.outputNodes.filter(op => op.id !== selected),
                  selectedNodeId: null,
                }
              })
              showToast('Node deleted', 'success')
            }
          }, 50)
        }
        // Let React Flow handle edge deletion - don't prevent default
      }
      if (e.key === 'f' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        rfInstance.current?.fitView({ padding: 0.2 })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [rfInstance])

  return null
}

export default function Canvas() {
  const nodeTypes = useMemo(() => ({ 
    agentNode: AgentNode as any,
    initialInputsNode: InitialInputsNode as any,
    outputNode: OutputNode as any,
  }), [])
  const edgeTypes = useMemo(() => ({ centerEdge: CenterEdge }), [])
  const nodes = useEditorStore(s => s.nodes)
  const dataFlowEdges = useEditorStore(s => s.edges)
  const crew = useEditorStore(s => s.crew)
  const onNodesChange = useEditorStore(s => s.onNodesChange)
  const onEdgesChange = useEditorStore(s => s.onEdgesChange)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)
  const rfInstance = useRef<ReactFlowInstance>(null)

  // Generate sub-agent relationship edges (dotted lines)
  const subAgentEdges = useMemo(() => {
    const edges: any[] = []
    const nameToNodeId = new Map<string, string>()
    
    // Map agent names to node IDs
    crew.forEach(agent => {
      nameToNodeId.set(agent.name, agent.id)
    })

    // Create edges for sub-agent relationships
    crew.forEach(agent => {
      if (agent.agents && agent.agents.length > 0) {
        const sourceId = agent.id
        agent.agents.forEach((subAgentName: string) => {
          const targetId = nameToNodeId.get(subAgentName)
          if (targetId && sourceId !== targetId) {
            edges.push({
              id: `subagent-${sourceId}-${targetId}`,
              source: sourceId,
              target: targetId,
              sourceHandle: 'center-source', // Connect to center handle
              targetHandle: 'center-target', // Connect to center handle
              type: 'centerEdge',
              animated: false,
              style: {
                stroke: '#9ca3af',
                strokeWidth: 1.5,
                strokeDasharray: '5,5',
              },
              className: 'sub-agent-edge',
              selectable: false,
            })
          }
        })
      }
    })
    
    return edges
  }, [crew])

  // Combine data flow edges (thick, solid, center-to-center) with sub-agent edges (dotted)
  const allEdges = useMemo(() => {
    // Make data flow edges thicker, solid, and center-to-center
    // The sourceHandle/targetHandle are already set to center handles in handleConnect
    const styledDataFlowEdges = dataFlowEdges.map(edge => ({
      ...edge,
      // Ensure edges route through center (already set in handleConnect, but ensure here)
      sourceHandle: edge.sourceHandle || 'center-source',
      targetHandle: edge.targetHandle || 'center-target',
      type: 'centerEdge', // Use center edge type for center-to-center connection
      style: {
        stroke: '#2aa3ff',
        strokeWidth: 3,
      },
      animated: false, // Solid line, not animated
      className: 'data-flow-edge',
      selectable: true, // Make edges selectable for deletion
      focusable: true, // Make edges focusable for keyboard deletion
      deletable: true, // Make edges deletable
    }))
    
    return [...styledDataFlowEdges, ...subAgentEdges]
  }, [dataFlowEdges, subAgentEdges])

  const handleConnect = useCallback(
    (connection: any) => {
      const validation = isValidConnection(connection)
      if (!validation.valid) {
        showToast(validation.error || 'Invalid connection', 'error')
        return
      }
      // Store original handles for validation, but route visually through center
      useEditorStore.setState(state => ({
        edges: [...state.edges, { 
          ...connection, 
          id: crypto.randomUUID(),
          // Preserve original handle info in data for validation
          data: { sourceHandle: connection.sourceHandle, targetHandle: connection.targetHandle },
          // Route visually through center handles
          sourceHandle: 'center-source',
          targetHandle: 'center-target',
        } as any],
      }))
      showToast('Connection created', 'success')
    },
    []
  )

  const fitViewOnInit = useCallback((instance: ReactFlowInstance) => {
    if (rfInstance.current !== instance) {
      (rfInstance as React.MutableRefObject<ReactFlowInstance | null>).current = instance
    }
    setTimeout(() => instance.fitView({ padding: 0.2 }), 0)
  }, [])

  return (
    <div className="w-full h-[calc(100vh-64px)]">
      <ReactFlow
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodes={nodes}
        edges={allEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={(changes) => {
          // Filter out changes to sub-agent edges, allow all other changes (including deletions)
          const dataFlowChanges = changes.filter(change => {
            // For removals, check if the edge is a sub-agent edge
            if (change.type === 'remove') {
              const edgeId = change.id
              // Check if this is a sub-agent edge by ID pattern
              if (edgeId && edgeId.startsWith('subagent-')) {
                return false // Don't allow removal of sub-agent edges
              }
              return true // Allow removal of data flow edges
            }
            // For select changes, only allow for data flow edges
            if (change.type === 'select') {
              const edgeId = 'id' in change ? change.id : undefined
              if (edgeId && edgeId.startsWith('subagent-')) {
                return false
              }
            }
            return true
          })
          
          // Apply all valid data flow edge changes (including deletions)
          if (dataFlowChanges.length > 0) {
            onEdgesChange(dataFlowChanges)
            // Show feedback for deletions
            const deletions = dataFlowChanges.filter(c => c.type === 'remove')
            if (deletions.length > 0) {
              showToast(`Deleted ${deletions.length} edge${deletions.length > 1 ? 's' : ''}`, 'success')
            }
          }
        }}
        onConnect={handleConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        isValidConnection={(conn) => isValidConnection(conn).valid}
        defaultEdgeOptions={{
          style: { strokeWidth: 3, stroke: '#2aa3ff' },
          animated: false,
          type: 'centerEdge',
          deletable: true,
        }}
        edgesFocusable={true}
        connectionLineStyle={{ strokeWidth: 3, stroke: '#2aa3ff' }}
        connectionLineType={ConnectionLineType.Straight}
        noPanClassName="nopan"
        noDragClassName="nodrag"
        fitView
        onInit={fitViewOnInit}
        proOptions={{ hideAttribution: true }}
      >
        <CanvasInner rfInstance={rfInstance} />
        <Background color="#eef2f7" gap={16} />
        <Controls position="top-right" className="!bg-white !shadow-soft !rounded-md !border" />
      </ReactFlow>
    </div>
  )
}


