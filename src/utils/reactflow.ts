import type { Connection } from 'reactflow'
import { useEditorStore } from '../store/useEditorStore'
import { parseSignature } from './signature'

export function isValidConnection(conn: Connection): boolean {
  const { crew } = useEditorStore.getState()
  if (!conn.source || !conn.target || !conn.sourceHandle || !conn.targetHandle) return false
  const srcAgent = crew.find(a => a.id === conn.source)
  const tgtAgent = crew.find(a => a.id === conn.target)
  if (!srcAgent || !tgtAgent) return false

  const srcSig = parseSignature(srcAgent.signature || '')
  const tgtSig = parseSignature(tgtAgent.signature || '')
  const validSource = srcSig.outputs.includes(conn.sourceHandle)
  const validTarget = tgtSig.inputs.includes(conn.targetHandle)
  return validSource && validTarget
}


