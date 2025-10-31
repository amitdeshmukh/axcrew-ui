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
        <label className="label">Definition (persona)</label>
        <textarea className="input min-h-[100px]" value={agent.definition || ''} onChange={e => {
          const next = e.target.value
          updateNodeConfig(agent.id, { definition: next })
          const base = validateAgent({ ...agent, definition: next }).errors
          setErrors(base)
        }} placeholder="At least 100 characters. If set, overrides prompt." />
        {errors['definition'] && <p className="mt-1 text-xs text-red-600">{errors['definition']}</p>}
      </div>
      <div>
        <label className="label">Prompt (alias of definition)</label>
        <textarea className="input min-h-[80px]" value={agent.prompt || ''} onChange={e => updateNodeConfig(agent.id, { prompt: e.target.value })} />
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
          <select className="input" value={agent.provider || ''} onChange={e => {
            const nextProvider = e.target.value
            const suggestion = suggestProviderKeyName(nextProvider)
            updateNodeConfig(agent.id, {
              provider: nextProvider,
              providerKeyName: suggestion || agent.providerKeyName
            })
          }}>
            <option value="">Select provider</option>
            {Array.from(SUPPORTED_PROVIDERS).map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Provider Key Name</label>
          <input className="input" value={agent.providerKeyName || ''} onChange={e => updateNodeConfig(agent.id, { providerKeyName: e.target.value })} placeholder={agent.provider ? (suggestProviderKeyName(agent.provider) || '') : ''} />
        </div>
      </div>
      <div>
        <label className="label">API URL (optional)</label>
        <input className="input" value={agent.apiURL || ''} onChange={e => {
          const next = e.target.value
          updateNodeConfig(agent.id, { apiURL: next })
          const base = validateAgent({ ...agent, apiURL: next }).errors
          setErrors(base)
        }} placeholder="https://... for custom endpoints (e.g., Ollama)" />
        {errors['apiURL'] && <p className="mt-1 text-xs text-red-600">{errors['apiURL']}</p>}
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
      <div>
        <label className="label">Temperature</label>
        <input className="input" type="number" min={0} max={2} step={0.1} value={agent.ai?.temperature ?? ''} onChange={e => {
          const val = e.target.value === '' ? undefined : Number(e.target.value)
          const next = { ...(agent.ai || {}), temperature: val }
          updateNodeConfig(agent.id, { ai: next })
          setErrors(validateAgent({ ...agent, ai: next }).errors)
        }} />
      </div>

      <ProviderArgsEditor />

      <div className="pt-3 border-t">
        <div className="font-medium text-sm mb-2 text-gray-800">MCP Servers</div>
        <McpEditor />
      </div>
    </div>
  )
}

function ProviderArgsEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null
  const args = agent.providerArgs || {}
  return (
    <div className="pt-3 border-t">
      <div className="font-medium text-sm mb-2 text-gray-800">Provider Args</div>
      <div className="text-xs text-gray-600 mb-2">Optional provider-specific parameters. For example, Azure OpenAI may use resourceName, deploymentName, version. Enter as key/value pairs.</div>
      <div className="space-y-2">
        {Object.entries(args).map(([k, v]) => (
          <div key={k} className="grid grid-cols-2 gap-2">
            <input className="input text-xs" value={k} readOnly />
            <input className="input text-xs" value={String(v)} onChange={e => updateNodeConfig(agent.id, { providerArgs: { ...args, [k]: e.target.value } })} />
          </div>
        ))}
      </div>
      <button className="btn-secondary text-xs mt-2" onClick={() => {
        const key = prompt('Provider arg key (e.g., resourceName)')
        if (!key) return
        updateNodeConfig(agent.id, { providerArgs: { ...args, [key]: '' } })
      }}>Add Provider Arg</button>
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


