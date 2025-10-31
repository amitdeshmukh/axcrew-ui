import { create } from 'zustand'
import type { Edge, Node, OnConnect, OnEdgesChange, OnNodesChange } from 'reactflow'
import { applyNodeChanges, applyEdgeChanges } from 'reactflow'

export type AgentConfigUI = {
  id: string
  name: string
  description?: string
  signature: string
  provider?: string
  providerKeyName?: string
  ai?: Record<string, any>
  options?: Record<string, any>
  definition?: string
  prompt?: string
  apiURL?: string
  providerArgs?: Record<string, any>
  functions?: string[]
  agents?: string[]
  examples?: Array<Record<string, any>>
  mcpServers?: Record<string, any>
}

type EditorState = {
  nodes: Node[]
  edges: Edge[]
  crew: AgentConfigUI[]
  selectedNodeId: string | null
  addNode: (agentPartial?: Partial<AgentConfigUI>) => void
  updateNodeConfig: (nodeId: string, newConfig: Partial<AgentConfigUI>) => void
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect
  setSelectedNodeId: (nodeId: string | null) => void
  importConfig: (json: any) => void
  exportUiConfig: () => string
  exportAgentConfig: () => string
  loadFromLocalStorage: () => void
  saveToLocalStorage: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  nodes: [],
  edges: [],
  crew: [],
  selectedNodeId: null,

  addNode: (agentPartial = {}) => {
    const id = crypto.randomUUID()
    const agent: AgentConfigUI = {
      id,
      name: agentPartial.name || `Agent ${get().crew.length + 1}`,
      description: agentPartial.description || '',
      signature: agentPartial.signature || 'input:string -> output:string',
      provider: agentPartial.provider || 'google-gemini',
      providerKeyName: agentPartial.providerKeyName || 'GEMINI_API_KEY',
      ai: agentPartial.ai || { model: 'gemini-1.5-flash', temperature: 0 },
      options: agentPartial.options || {},
      functions: agentPartial.functions || [],
      agents: agentPartial.agents || [],
      examples: agentPartial.examples || [],
      mcpServers: agentPartial.mcpServers || {},
    }
    const node: Node = {
      id,
      type: 'agentNode',
      position: { x: 100 + get().nodes.length * 40, y: 100 },
      data: { agentId: id },
    }
    set(state => ({
      crew: [...state.crew, agent],
      nodes: [...state.nodes, node],
      selectedNodeId: id,
    }))
  },

  updateNodeConfig: (nodeId, newConfig) => {
    set(state => ({
      crew: state.crew.map(a => (a.id === nodeId ? { ...a, ...newConfig } : a)),
    }))
  },

  onNodesChange: changes => {
    set(state => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }))
  },

  onEdgesChange: changes => {
    set(state => ({ edges: applyEdgeChanges(changes, state.edges) }))
  },

  onConnect: connection => {
    set(state => ({ edges: [...state.edges, { ...connection, id: crypto.randomUUID() } as any] }))
  },

  setSelectedNodeId: nodeId => set({ selectedNodeId: nodeId }),

  importConfig: (json: any) => {
    // Minimal: accept ax-crew-ui-config format else agentConfig.json (crew only)
    if (json && json.workflow && Array.isArray(json.crew)) {
      const nodes = json.workflow.nodes as Node[]
      const edges = json.workflow.edges as Edge[]
      const crew = json.crew as AgentConfigUI[]
      set({ nodes, edges, crew })
      return
    }
    if (json && Array.isArray(json.crew)) {
      const crew = (json.crew as any[]).map(a => ({ ...a, id: crypto.randomUUID() }))
      const nodes: Node[] = crew.map((a, i) => ({
        id: a.id,
        type: 'agentNode',
        position: { x: 120 * i, y: 100 },
        data: { agentId: a.id },
      }))
      set({ crew, nodes, edges: [] })
    }
  },

  exportUiConfig: () => {
    const { nodes, edges, crew } = get()
    const json = JSON.stringify({ crew, workflow: { nodes, edges } }, null, 2)
    return json
  },

  exportAgentConfig: () => {
    const { crew } = get()
    const sanitized = crew.map(({ id, ...rest }) => rest)
    return JSON.stringify({ crew: sanitized }, null, 2)
  },
  loadFromLocalStorage: () => {
    try {
      const raw = localStorage.getItem('axcrew-ui')
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed && parsed.crew && parsed.workflow) {
        set({ crew: parsed.crew, nodes: parsed.workflow.nodes, edges: parsed.workflow.edges })
      }
    } catch {}
  },
  saveToLocalStorage: () => {
    try {
      const { crew, nodes, edges } = get()
      const payload = JSON.stringify({ crew, workflow: { nodes, edges } })
      localStorage.setItem('axcrew-ui', payload)
    } catch {}
  },
}))


