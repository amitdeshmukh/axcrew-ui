import type { Connection } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { parseSignature, getFieldType } from './signature'

function hasCycle(sourceId: string, targetId: string, edges: any[]): boolean {
  // Check if adding this edge would create a cycle
  const visited = new Set<string>()
  const recStack = new Set<string>()

  function dfs(nodeId: string): boolean {
    if (recStack.has(nodeId)) return true // cycle detected
    if (visited.has(nodeId)) return false
    visited.add(nodeId)
    recStack.add(nodeId)

    // Check all outgoing edges (including the potential new one)
    const outgoingEdges = edges.filter(e => e.source === nodeId)
    if (nodeId === sourceId) {
      // Include the potential new edge
      const potentialTarget = targetId
      if (dfs(potentialTarget)) return true
    }

    for (const edge of outgoingEdges) {
      if (dfs(edge.target)) return true
    }

    recStack.delete(nodeId)
    return false
  }

  return dfs(targetId)
}

export function isValidConnection(conn: Connection): { valid: boolean; error?: string } {
  const { crew, edges, initialInputs, outputNodes } = useEditorStore.getState()
  
  if (!conn.source || !conn.target || !conn.sourceHandle || !conn.targetHandle) {
    return { valid: false, error: 'Missing connection parameters' }
  }

  // No self-loops
  if (conn.source === conn.target) {
    return { valid: false, error: 'Cannot connect a node to itself' }
  }

  // Check if source is initial inputs node
  const srcInitialInputs = initialInputs.find(ip => ip.id === conn.source)
  const tgtOutputNode = outputNodes.find(op => op.id === conn.target)
  const tgtAgent = crew.find(a => a.id === conn.target)
  
  if (srcInitialInputs) {
    // Connecting from initial inputs node
    if (!tgtAgent) {
      return { valid: false, error: 'Target agent not found' }
    }
    
    const tgtSig = parseSignature(tgtAgent.signature || '')
    const validTarget = tgtSig.inputs.some(f => f.name === conn.targetHandle)
    
    if (!validTarget) {
      return { valid: false, error: `Input handle "${conn.targetHandle}" not found in target agent` }
    }
    
    // Check if output exists in initial inputs
    const output = srcInitialInputs.outputs.find(o => o.name === conn.sourceHandle)
    if (!output) {
      return { valid: false, error: `Output handle "${conn.sourceHandle}" not found in input node` }
    }
    
    // Check type matching
    const targetType = getFieldType(tgtAgent.signature, conn.targetHandle, true)
    if (targetType && output.type !== targetType) {
      return {
        valid: false,
        error: `Type mismatch: input node output "${conn.sourceHandle}" is ${output.type}, but input "${conn.targetHandle}" expects ${targetType}`,
      }
    }
    
    // Check if target handle already has a connection
    const existingConnection = edges.find(
      e => e.target === conn.target && e.targetHandle === conn.targetHandle
    )
    if (existingConnection) {
      return {
        valid: false,
        error: `Input handle "${conn.targetHandle}" already has a connection`,
      }
    }
    
    return { valid: true }
  }
  
  // Check if target is output node (only accept from agents)
  if (tgtOutputNode) {
    const srcAgent = crew.find(a => a.id === conn.source)
    if (!srcAgent) {
      return { valid: false, error: 'Output nodes can only receive connections from agents' }
    }
    
    const srcSig = parseSignature(srcAgent.signature || '')
    const validSource = srcSig.outputs.some(f => f.name === conn.sourceHandle)
    
    if (!validSource) {
      return { valid: false, error: `Output handle "${conn.sourceHandle}" not found in source agent` }
    }
    
    // Check if input exists in output node
    const input = tgtOutputNode.inputs.find(i => i.name === conn.targetHandle)
    if (!input) {
      return { valid: false, error: `Input handle "${conn.targetHandle}" not found in output node` }
    }
    
    // Check type matching
    const sourceType = getFieldType(srcAgent.signature, conn.sourceHandle, false)
    if (sourceType && input.type !== sourceType) {
      return {
        valid: false,
        error: `Type mismatch: agent output "${conn.sourceHandle}" is ${sourceType}, but output node input "${conn.targetHandle}" expects ${input.type}`,
      }
    }
    
    // Check if target handle already has a connection
    const existingConnection = edges.find(
      e => e.target === conn.target && e.targetHandle === conn.targetHandle
    )
    if (existingConnection) {
      return {
        valid: false,
        error: `Input handle "${conn.targetHandle}" already has a connection`,
      }
    }
    
    return { valid: true }
  }
  
  // Regular agent-to-agent connection
  const srcAgent = crew.find(a => a.id === conn.source)
  if (!srcAgent || !tgtAgent) {
    return { valid: false, error: 'Source or target agent not found' }
  }

  const srcSig = parseSignature(srcAgent.signature || '')
  const tgtSig = parseSignature(tgtAgent.signature || '')

  // Validate handles exist
  const validSource = srcSig.outputs.some(f => f.name === conn.sourceHandle)
  const validTarget = tgtSig.inputs.some(f => f.name === conn.targetHandle)

  if (!validSource) {
    return { valid: false, error: `Output handle "${conn.sourceHandle}" not found in source agent` }
  }

  if (!validTarget) {
    return { valid: false, error: `Input handle "${conn.targetHandle}" not found in target agent` }
  }

  // Check type matching
  const sourceType = getFieldType(srcAgent.signature, conn.sourceHandle, false)
  const targetType = getFieldType(tgtAgent.signature, conn.targetHandle, true)

  if (sourceType && targetType && sourceType !== targetType) {
    return {
      valid: false,
      error: `Type mismatch: output "${conn.sourceHandle}" is ${sourceType}, but input "${conn.targetHandle}" expects ${targetType}`,
    }
  }

  // Check if target handle already has a connection
  const existingConnection = edges.find(
    e => e.target === conn.target && e.targetHandle === conn.targetHandle
  )
  if (existingConnection) {
    return {
      valid: false,
      error: `Input handle "${conn.targetHandle}" already has a connection`,
    }
  }

  // Check for cycles (input nodes don't create cycles)
  if (hasCycle(conn.source, conn.target, edges)) {
    return { valid: false, error: 'This connection would create a cycle in the workflow' }
  }

  return { valid: true }
}


