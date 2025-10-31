import { useMemo, useState } from 'react'
import { useEditorStore, type InitialInputsConfig, type OutputNodeConfig } from '../store/useEditorStore'
import { validateAgent } from '../utils/validation'
import { validateSignature } from '../utils/signature'
import { SUPPORTED_PROVIDERS, suggestProviderKeyName } from '../utils/providers'
import { getProviderOptions, type ProviderOptionsSchema } from '../utils/providerOptions'
import { Plus, X } from 'lucide-react'

export default function Sidebar() {
  const selectedNodeId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const initialInputs = useEditorStore(s => s.initialInputs)
  const outputNodes = useEditorStore(s => s.outputNodes)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const updateInitialInputs = useEditorStore(s => s.updateInitialInputs)
  const updateOutputNode = useEditorStore(s => s.updateOutputNode)

  const agent = useMemo(() => crew.find(a => a.id === selectedNodeId), [crew, selectedNodeId])
  const initialInputsConfig = useMemo(() => initialInputs.find(ip => ip.id === selectedNodeId), [initialInputs, selectedNodeId])
  const outputNodeConfig = useMemo(() => outputNodes.find(op => op.id === selectedNodeId), [outputNodes, selectedNodeId])
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Show input node editor if input node is selected
  if (initialInputsConfig) {
    return <InitialInputsEditor config={initialInputsConfig} />
  }
  
  // Show output node editor if output node is selected
  if (outputNodeConfig) {
    return <OutputNodeEditor config={outputNodeConfig} />
  }
  
  if (!agent) return (
    <div className="p-4 text-gray-500">Select an agent, input node, or output node to edit its configuration.</div>
  )

  return (
    <div className="space-y-4 overflow-y-auto">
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
        <div className="font-medium text-sm mb-2 text-gray-800">Options</div>
        <OptionsEditor />
      </div>

      <div className="pt-3 border-t">
        <div className="font-medium text-sm mb-2 text-gray-800">Functions</div>
        <FunctionsEditor />
      </div>

      <div className="pt-3 border-t">
        <div className="font-medium text-sm mb-2 text-gray-800">Sub-Agents</div>
        <AgentsEditor />
      </div>

      <div className="pt-3 border-t">
        <div className="font-medium text-sm mb-2 text-gray-800">Examples</div>
        <ExamplesEditor />
      </div>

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

function OptionsEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null

  const options = agent.options || {}
  const provider = agent.provider || ''
  const providerOptions = getProviderOptions(provider)
  const commonOptions = ['showThoughts', 'thinkingTokenBudget', 'debug']
  const providerOptionKeys = Object.keys(providerOptions)
  
  const updateOption = (key: string, value: any) => {
    updateNodeConfig(agent.id, { options: { ...options, [key]: value } as any })
  }

  const updateNestedOption = (key: string, nestedKey: string, value: any) => {
    const current = options[key] || {}
    updateOption(key, { ...current, [nestedKey]: value })
  }

  const renderOptionInput = (key: string, schema: ProviderOptionsSchema[string], value: any, path: string = '') => {
    const fullPath = path ? `${path}.${key}` : key
    
    if (schema.type === 'boolean') {
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value === true}
            onChange={e => {
              if (path) {
                updateNestedOption(path, key, e.target.checked)
              } else {
                updateOption(key, e.target.checked)
              }
            }}
            className="w-4 h-4"
          />
          <span className="text-xs text-gray-600">{schema.description || key}</span>
        </div>
      )
    }

    if (schema.type === 'number') {
      return (
        <div className="flex items-center gap-2">
          <label className="text-xs min-w-[120px]">{schema.description || key}:</label>
          <input
            className="input text-xs flex-1"
            type="number"
            value={value ?? schema.default ?? ''}
            onChange={e => {
              const numValue = e.target.value === '' ? undefined : Number(e.target.value)
              if (path) {
                updateNestedOption(path, key, numValue)
              } else {
                updateOption(key, numValue)
              }
            }}
            placeholder={schema.default ? `Default: ${schema.default}` : 'number'}
          />
        </div>
      )
    }

    if (schema.type === 'string') {
      return (
        <div className="flex items-center gap-2">
          <label className="text-xs min-w-[120px]">{schema.description || key}:</label>
          <input
            className="input text-xs flex-1"
            type="text"
            value={value ?? schema.default ?? ''}
            onChange={e => {
              if (path) {
                updateNestedOption(path, key, e.target.value || undefined)
              } else {
                updateOption(key, e.target.value || undefined)
              }
            }}
            placeholder={schema.default || 'string value'}
          />
        </div>
      )
    }

    if (schema.type === 'object' && schema.nested) {
      const objValue = value || {}
      return (
        <div className="surface p-2 space-y-2">
          <div className="text-xs font-semibold">{schema.description || key}</div>
          {Object.entries(schema.nested).map(([nestedKey, nestedSchema]) =>
            renderOptionInput(nestedKey, nestedSchema, objValue[nestedKey], key)
          )}
        </div>
      )
    }

    // Generic object/JSON editor
    return (
      <div className="flex items-start gap-2">
        <label className="text-xs min-w-[120px]">{schema.description || key}:</label>
        <textarea
          className="input text-xs flex-1 font-mono min-h-[60px]"
          value={value ? JSON.stringify(value, null, 2) : ''}
          onChange={e => {
            try {
              const parsed = e.target.value ? JSON.parse(e.target.value) : undefined
              if (path) {
                updateNestedOption(path, key, parsed)
              } else {
                updateOption(key, parsed)
              }
            } catch {
              // Invalid JSON, ignore
            }
          }}
          placeholder="JSON object"
        />
      </div>
    )
  }

  const customOptions = Object.entries(options).filter(
    ([k]) => !commonOptions.includes(k) && !providerOptionKeys.includes(k)
  )
  
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-600 mb-2">
        Agent options. Common options and provider-specific options are shown below.
      </div>

      {/* Common Options */}
      <div>
        <div className="text-xs font-semibold mb-2 text-gray-700">Common Options</div>
        <div className="space-y-2">
          {commonOptions.map(key => (
            <div key={key} className="grid grid-cols-2 gap-2 items-center">
              <label className="text-xs">{key}</label>
              <input
                className="input text-xs"
                type={key === 'thinkingTokenBudget' ? 'number' : 'text'}
                value={String(options[key as keyof typeof options] ?? '')}
                onChange={e => {
                  const value = key === 'thinkingTokenBudget' ? Number(e.target.value) || undefined : e.target.value || undefined
                  updateOption(key, value)
                }}
                placeholder={key === 'thinkingTokenBudget' ? 'e.g., 1000' : key === 'showThoughts' ? 'true/false' : 'value'}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Provider-Specific Options */}
      {providerOptionKeys.length > 0 && (
        <div>
          <div className="text-xs font-semibold mb-2 text-gray-700">
            {provider} Options
          </div>
          <div className="space-y-2">
            {providerOptionKeys.map(key => {
              const schema = providerOptions[key]
              const value = options[key]
              return (
                <div key={key} className="border-b border-gray-100 pb-2 last:border-0">
                  {renderOptionInput(key, schema, value)}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Custom Options */}
      {customOptions.length > 0 && (
        <div>
          <div className="text-xs font-semibold mb-2 text-gray-700">Custom Options</div>
          <div className="space-y-2">
            {customOptions.map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-2">
                <input className="input text-xs" value={k} readOnly />
                <div className="flex gap-1">
                  <input
                    className="input text-xs flex-1"
                    value={typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')}
                    onChange={e => {
                      try {
                        const parsed = JSON.parse(e.target.value)
                        updateOption(k, parsed)
                      } catch {
                        updateOption(k, e.target.value || undefined)
                      }
                    }}
                  />
                  <button
                    className="btn-secondary text-xs px-2"
                    onClick={() => {
                      const { [k]: _, ...rest } = options
                      updateNodeConfig(agent.id, { options: rest })
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        className="btn-secondary text-xs"
        onClick={() => {
          const key = prompt('Custom option key')
          if (!key) return
          updateOption(key, '')
        }}
      >
        Add Custom Option
      </button>
    </div>
  )
}

function FunctionsEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null

  const functions = agent.functions || []
  
  return (
    <div className="space-y-2">
      <div className="text-xs text-gray-600 mb-2">Function names available to this agent</div>
      {functions.map((fn, idx) => (
        <div key={idx} className="flex gap-2">
          <input
            className="input text-xs flex-1"
            value={fn}
            onChange={e => {
              const updated = [...functions]
              updated[idx] = e.target.value
              updateNodeConfig(agent.id, { functions: updated.filter(Boolean) })
            }}
            placeholder="Function name"
          />
          <button className="btn-secondary text-xs px-2" onClick={() => {
            updateNodeConfig(agent.id, { functions: functions.filter((_, i) => i !== idx) })
          }}>×</button>
        </div>
      ))}
      <button className="btn-secondary text-xs" onClick={() => {
        updateNodeConfig(agent.id, { functions: [...functions, ''] })
      }}>Add Function</button>
    </div>
  )
}

function AgentsEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null

  const agents = agent.agents || []
  const availableAgents = crew.filter(a => a.id !== agentId).map(a => a.name)
  
  return (
    <div className="space-y-2">
      <div className="text-xs text-gray-600 mb-2">Sub-agent names available to this agent</div>
      {agents.map((subAgent, idx) => (
        <div key={idx} className="flex gap-2">
          <select
            className="input text-xs flex-1"
            value={subAgent}
            onChange={e => {
              const updated = [...agents]
              updated[idx] = e.target.value
              updateNodeConfig(agent.id, { agents: updated.filter(Boolean) })
            }}
          >
            <option value="">Select agent...</option>
            {availableAgents.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button className="btn-secondary text-xs px-2" onClick={() => {
            updateNodeConfig(agent.id, { agents: agents.filter((_, i) => i !== idx) })
          }}>×</button>
        </div>
      ))}
      <button className="btn-secondary text-xs" onClick={() => {
        if (availableAgents.length === 0) {
          alert('No other agents available. Add more agents first.')
          return
        }
        updateNodeConfig(agent.id, { agents: [...agents, ''] })
      }}>Add Sub-Agent</button>
    </div>
  )
}

function ExamplesEditor() {
  const agentId = useEditorStore(s => s.selectedNodeId)
  const crew = useEditorStore(s => s.crew)
  const updateNodeConfig = useEditorStore(s => s.updateNodeConfig)
  const agent = crew.find(a => a.id === agentId)
  if (!agent) return null

  const examples = agent.examples || []
  
  return (
    <div className="space-y-2">
      <div className="text-xs text-gray-600 mb-2">DSPy examples for the agent to learn from</div>
      {examples.map((ex, idx) => (
        <div key={idx} className="surface p-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-semibold">Example {idx + 1}</span>
            <button className="btn-secondary text-xs px-2" onClick={() => {
              updateNodeConfig(agent.id, { examples: examples.filter((_, i) => i !== idx) })
            }}>×</button>
          </div>
          <textarea
            className="input text-xs min-h-[60px] font-mono"
            value={JSON.stringify(ex, null, 2)}
            onChange={e => {
              try {
                const parsed = JSON.parse(e.target.value)
                const updated = [...examples]
                updated[idx] = parsed
                updateNodeConfig(agent.id, { examples: updated })
              } catch {
                // Invalid JSON, don't update
              }
            }}
            placeholder='{"input": "value", "output": "value"}'
          />
        </div>
      ))}
      <button className="btn-secondary text-xs" onClick={() => {
        updateNodeConfig(agent.id, { examples: [...examples, {}] })
      }}>Add Example</button>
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
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-semibold text-gray-800">{name}</div>
            <button className="btn-secondary text-xs px-2" onClick={() => {
              const { [name]: _, ...rest } = mcp
              updateNodeConfig(agent.id, { mcpServers: rest })
            }}>×</button>
          </div>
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

function InitialInputsEditor({ config }: { config: InitialInputsConfig }) {
  const updateInitialInputs = useEditorStore(s => s.updateInitialInputs)
  
  const addOutput = () => {
    const newOutput = { name: '', type: 'string' as const, value: '' }
    updateInitialInputs(config.id, {
      outputs: [...config.outputs, newOutput]
    })
  }
  
  const removeOutput = (idx: number) => {
    updateInitialInputs(config.id, {
      outputs: config.outputs.filter((_, i) => i !== idx)
    })
  }
  
  const updateOutput = (idx: number, field: 'name' | 'type' | 'value', value: string) => {
    const updated = [...config.outputs]
    updated[idx] = { ...updated[idx], [field]: value }
    updateInitialInputs(config.id, { outputs: updated })
  }
  
  return (
    <div className="space-y-4 overflow-y-auto">
      <div>
        <label className="label">Name</label>
        <input 
          className="input" 
          value={config.name} 
          onChange={e => updateInitialInputs(config.id, { name: e.target.value })} 
        />
      </div>
      
      <div className="pt-3 border-t">
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Output Fields</label>
          <button
            className="btn-secondary text-xs"
            onClick={addOutput}
          >
            <Plus size={14} />
            Add Field
          </button>
        </div>
        
        {config.outputs.length === 0 ? (
          <div className="text-xs text-gray-500 italic py-2">No output fields defined. Add fields to connect to agents.</div>
        ) : (
          <div className="space-y-3">
            {config.outputs.map((output, idx) => (
              <div key={idx} className="surface p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">Field {idx + 1}</span>
                  <button
                    className="text-red-600 hover:text-red-700"
                    onClick={() => removeOutput(idx)}
                    aria-label="Remove field"
                  >
                    <X size={14} />
                  </button>
                </div>
                
                <div>
                  <label className="text-xs text-gray-600">Name</label>
                  <input
                    className="input text-xs"
                    value={output.name}
                    onChange={e => updateOutput(idx, 'name', e.target.value)}
                    placeholder="field-name"
                  />
                </div>
                
                <div>
                  <label className="text-xs text-gray-600">Type</label>
                  <select
                    className="input text-xs"
                    value={output.type}
                    onChange={e => updateOutput(idx, 'type', e.target.value as any)}
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="json">json</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-xs text-gray-600">Default Value (optional)</label>
                  <input
                    className="input text-xs"
                    value={output.value || ''}
                    onChange={e => updateOutput(idx, 'value', e.target.value)}
                    placeholder="Leave empty or provide default"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function OutputNodeEditor({ config }: { config: OutputNodeConfig }) {
  const updateOutputNode = useEditorStore(s => s.updateOutputNode)
  
  const addInput = () => {
    const newInput = { name: '', type: 'string' as const }
    updateOutputNode(config.id, {
      inputs: [...config.inputs, newInput]
    })
  }
  
  const removeInput = (idx: number) => {
    updateOutputNode(config.id, {
      inputs: config.inputs.filter((_, i) => i !== idx)
    })
  }
  
  const updateInput = (idx: number, field: 'name' | 'type', value: string) => {
    const updated = [...config.inputs]
    updated[idx] = { ...updated[idx], [field]: value }
    updateOutputNode(config.id, { inputs: updated })
  }
  
  return (
    <div className="space-y-4 overflow-y-auto">
      <div>
        <label className="label">Name</label>
        <input 
          className="input" 
          value={config.name} 
          onChange={e => updateOutputNode(config.id, { name: e.target.value })} 
        />
      </div>
      
      <div className="pt-3 border-t">
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Input Fields</label>
          <button
            className="btn-secondary text-xs"
            onClick={addInput}
          >
            <Plus size={14} />
            Add Field
          </button>
        </div>
        
        <div className="text-xs text-gray-500 mb-2">
          Define input fields that match agent output types. Connect agent outputs to these inputs.
        </div>
        
        {config.inputs.length === 0 ? (
          <div className="text-xs text-gray-500 italic py-2">No input fields defined. Add fields to connect from agents.</div>
        ) : (
          <div className="space-y-3">
            {config.inputs.map((input, idx) => (
              <div key={idx} className="surface p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">Field {idx + 1}</span>
                  <button
                    className="text-red-600 hover:text-red-700"
                    onClick={() => removeInput(idx)}
                    aria-label="Remove field"
                  >
                    <X size={14} />
                  </button>
                </div>
                
                <div>
                  <label className="text-xs text-gray-600">Name</label>
                  <input
                    className="input text-xs"
                    value={input.name}
                    onChange={e => updateInput(idx, 'name', e.target.value)}
                    placeholder="field-name"
                  />
                </div>
                
                <div>
                  <label className="text-xs text-gray-600">Type</label>
                  <select
                    className="input text-xs"
                    value={input.type}
                    onChange={e => updateInput(idx, 'type', e.target.value as any)}
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="json">json</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


