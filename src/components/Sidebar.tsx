import { useMemo, useState } from 'react'
import { useEditorStore } from '../store/useEditorStore'
import { validateAgent } from '../utils/validation'
import { validateSignature } from '../utils/signature'

export default function Sidebar() {
  const selectedNodeId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)

  const agent = useMemo(() => crew.find(a => a.id === selectedNodeId), [crew, selectedNodeId])
  const [errors, setErrors] = useState<Record<string, string>>({})
  if (!agent) return (
    <div className="p-4 text-gray-500">Select an agent to edit its configuration.</div>
  )

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Name</label>
        <input className="input" value={agent.name} onChange={e => {
          updateNodeConfig(agent.id, { name: e.target.value })
          setErrors(validateAgent({ ...agent, name: e.target.value }).errors)
        }} />
        {errors['name'] && <p className="mt-1 text-xs text-red-600">{errors['name']}</p>}
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input min-h-[80px]" value={agent.description || ''} onChange={e => updateNodeConfig(agent.id, { description: e.target.value })} />
      </div>
      <div>
        <label className="label">Signature</label>
        <input className="input" value={agent.signature} onChange={e => {
          const next = e.target.value
          updateNodeConfig(agent.id, { signature: next })
          const sigErr = validateSignature(next)
          const base = validateAgent({ ...agent, signature: next }).errors
          setErrors({ ...base, signature: sigErr ?? base['signature'] })
        }} />
        {errors['signature'] && <p className="mt-1 text-xs text-red-600">{errors['signature']}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Provider</label>
          <input className="input" value={agent.provider || ''} onChange={e => updateNodeConfig(agent.id, { provider: e.target.value })} />
        </div>
        <div>
          <label className="label">Provider Key Name</label>
          <input className="input" value={agent.providerKeyName || ''} onChange={e => updateNodeConfig(agent.id, { providerKeyName: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="label">AI Model</label>
        <input className="input" value={agent.ai?.model || ''} onChange={e => {
          const next = { ...(agent.ai || {}), model: e.target.value }
          updateNodeConfig(agent.id, { ai: next })
          setErrors(validateAgent({ ...agent, ai: next }).errors)
        }} />
        {errors['ai.model'] && <p className="mt-1 text-xs text-red-600">{errors['ai.model']}</p>}
      </div>

      <div className="pt-3 border-t">
        <div className="font-medium text-sm mb-2 text-gray-800">MCP Servers</div>
        <McpEditor />
      </div>
    </div>
  )
}

function McpEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null

  const mcp = agent.mcpServers || {}
  return (
    <div className="space-y-3">
      {Object.entries(mcp).map(([name, cfg]) => (
        <div key={name} className="surface p-2">
          <div className="text-xs font-semibold mb-2 text-gray-800">{name}</div>
          {'command' in (cfg as any) && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs">command</label>
                <input className="input text-xs" value={(cfg as any).command || ''} onChange={e => updateNodeConfig(agent.id, { mcpServers: { ...mcp, [name]: { ...(cfg as any), command: e.target.value } } })} />
              </div>
              <div>
                <label className="block text-xs">args (csv)</label>
                <input className="input text-xs" value={((cfg as any).args || []).join(',')} onChange={e => updateNodeConfig(agent.id, { mcpServers: { ...mcp, [name]: { ...(cfg as any), args: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } } })} />
              </div>
            </div>
          )}
          {'sseUrl' in (cfg as any) && (
            <div>
              <label className="block text-xs">sseUrl</label>
              <input className="input text-xs" value={(cfg as any).sseUrl || ''} onChange={e => updateNodeConfig(agent.id, { mcpServers: { ...mcp, [name]: { ...(cfg as any), sseUrl: e.target.value } } })} />
            </div>
          )}
          {'mcpEndpoint' in (cfg as any) && (
            <div>
              <label className="block text-xs">mcpEndpoint</label>
              <input className="input text-xs" value={(cfg as any).mcpEndpoint || ''} onChange={e => updateNodeConfig(agent.id, { mcpServers: { ...mcp, [name]: { ...(cfg as any), mcpEndpoint: e.target.value } } })} />
            </div>
          )}
        </div>
      ))}
      <button className="btn-secondary text-xs" onClick={() => {
        const name = prompt('New MCP server name (e.g., filesystem)')
        if (!name) return
        updateNodeConfig(agent.id, { mcpServers: { ...mcp, [name]: { command: 'npx', args: [] } } })
      }}>Add MCP server</button>
    </div>
  )
}


