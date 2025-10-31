import type { AgentConfigUI } from '../store/useEditorStore'

export function generateAgentConfig(crew: AgentConfigUI[]) {
  const sanitized = crew.map(({ id, ...rest }) => {
    // Remove undefined values and empty arrays/objects
    const cleaned: any = {}
    for (const [key, value] of Object.entries(rest)) {
      if (value === undefined || value === null) continue
      if (Array.isArray(value) && value.length === 0) continue
      if (typeof value === 'object' && Object.keys(value).length === 0) continue
      cleaned[key] = value
    }
    // Ensure required fields exist
    if (!cleaned.name) cleaned.name = 'Unnamed Agent'
    if (!cleaned.signature) cleaned.signature = 'input:string -> output:string'
    if (!cleaned.provider) cleaned.provider = 'google-gemini'
    if (!cleaned.ai) cleaned.ai = { model: 'gemini-1.5-flash', temperature: 0 }
    return cleaned
  })
  return JSON.stringify({ crew: sanitized }, null, 2)
}


