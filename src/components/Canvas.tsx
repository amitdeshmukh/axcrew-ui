import React, { useCallback, useMemo } from 'react'
import ReactFlow, { Background, Controls, useReactFlow } from 'reactflow'
import 'reactflow/dist/style.css'
import { useEditorStore } from '../store/useEditorStore'
import AgentNode from '../nodes/AgentNode'
import { isValidConnection } from '../utils/reactflow'

export default function Canvas() {
  const nodeTypes = useMemo(() => ({ agentNode: AgentNode as any }), [])
  const nodes = useEditorStore(s => s.nodes)
  const edges = useEditorStore(s => s.edges)
  const onNodesChange = useEditorStore(s => s.onNodesChange)
  const onEdgesChange = useEditorStore(s => s.onEdgesChange)
  const onConnect = useEditorStore(s => s.onConnect)
  const setSelectedNodeId = useEditorStore(s => s.setSelectedNodeId)

  const fitViewOnInit = useCallback((instance: any) => {
    setTimeout(() => instance.fitView({ padding: 0.2 }), 0)
  }, [])

  return (
    <div className="w-full h-[calc(100vh-64px)]">
      <ReactFlow
        nodeTypes={nodeTypes}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        isValidConnection={isValidConnection}
        noPanClassName="nopan"
        noDragClassName="nodrag"
        fitView
        onInit={fitViewOnInit}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#eef2f7" gap={16} />
        <Controls position="top-right" className="!bg-white !shadow-soft !rounded-md !border" />
      </ReactFlow>
    </div>
  )
}


