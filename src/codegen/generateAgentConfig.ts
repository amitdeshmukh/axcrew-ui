import type { AgentConfigUI } from '../store/useEditorStore'

export function generateAgentConfig(crew: AgentConfigUI[]) {
  const sanitized = crew.map(({ id, ...rest }) => rest)
  return JSON.stringify({ crew: sanitized }, null, 2)
}


