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

export type InitialInputsConfig = {
  id: string
  name: string
  outputs: Array<{ name: string; type: 'string' | 'number' | 'boolean' | 'json'; value?: string }>
}

export type OutputNodeConfig = {
  id: string
  name: string
  inputs: Array<{ name: string; type: 'string' | 'number' | 'boolean' | 'json' }>
}

type EditorState = {
  nodes: Node[]
  edges: Edge[]
  crew: AgentConfigUI[]
  initialInputs: InitialInputsConfig[]
  outputNodes: OutputNodeConfig[]
  selectedNodeId: string | null
  addNode: (agentPartial?: Partial<AgentConfigUI>) => void
  addInitialInputsNode: () => void
  addOutputNode: () => void
  updateNodeConfig: (nodeId: string, newConfig: Partial<AgentConfigUI>) => void
  updateInitialInputs: (nodeId: string, newConfig: Partial<InitialInputsConfig>) => void
  updateOutputNode: (nodeId: string, newConfig: Partial<OutputNodeConfig>) => void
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
  initialInputs: [],
  outputNodes: [],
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

  addInitialInputsNode: () => {
    const id = crypto.randomUUID()
    const initialInput: InitialInputsConfig = {
      id,
      name: 'Input Node',
      outputs: [],
    }
    const node: Node = {
      id,
      type: 'initialInputsNode',
      position: { x: 50, y: 100 + get().nodes.length * 40 },
      data: { initialInputsId: id },
    }
    set(state => ({
      initialInputs: [...state.initialInputs, initialInput],
      nodes: [...state.nodes, node],
      selectedNodeId: id,
    }))
  },

  addOutputNode: () => {
    const id = crypto.randomUUID()
    const outputNode: OutputNodeConfig = {
      id,
      name: 'Output Node',
      inputs: [],
    }
    const node: Node = {
      id,
      type: 'outputNode',
      position: { x: 800 + get().nodes.length * 40, y: 100 },
      data: { outputNodeId: id },
    }
    set(state => ({
      outputNodes: [...state.outputNodes, outputNode],
      nodes: [...state.nodes, node],
      selectedNodeId: id,
    }))
  },

  updateNodeConfig: (nodeId, newConfig) => {
    set(state => {
      const updated = {
        crew: state.crew.map(a => (a.id === nodeId ? { ...a, ...newConfig } : a)),
      }
      // Auto-save on changes
      setTimeout(() => {
        try {
          const current = useEditorStore.getState()
          const payload = JSON.stringify({ 
            crew: current.crew, 
            initialInputs: current.initialInputs,
            outputNodes: current.outputNodes,
            workflow: { nodes: current.nodes, edges: current.edges } 
          })
          localStorage.setItem('axcrew-ui', payload)
        } catch {}
      }, 500)
      return updated
    })
  },

  updateInitialInputs: (nodeId, newConfig) => {
    set(state => {
      const updated = {
        initialInputs: state.initialInputs.map(ip => (ip.id === nodeId ? { ...ip, ...newConfig } : ip)),
      }
      // Auto-save on changes
      setTimeout(() => {
        try {
          const current = useEditorStore.getState()
          const payload = JSON.stringify({ 
            crew: current.crew, 
            initialInputs: current.initialInputs,
            outputNodes: current.outputNodes,
            workflow: { nodes: current.nodes, edges: current.edges } 
          })
          localStorage.setItem('axcrew-ui', payload)
        } catch {}
      }, 500)
      return updated
    })
  },

  updateOutputNode: (nodeId, newConfig) => {
    set(state => {
      const updated = {
        outputNodes: state.outputNodes.map(op => (op.id === nodeId ? { ...op, ...newConfig } : op)),
      }
      // Auto-save on changes
      setTimeout(() => {
        try {
          const current = useEditorStore.getState()
          const payload = JSON.stringify({ 
            crew: current.crew, 
            initialInputs: current.initialInputs,
            outputNodes: current.outputNodes,
            workflow: { nodes: current.nodes, edges: current.edges } 
          })
          localStorage.setItem('axcrew-ui', payload)
        } catch {}
      }, 500)
      return updated
    })
  },

  onNodesChange: changes => {
    set(state => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }))
    // Auto-save on node changes
    setTimeout(() => {
      try {
        const current = useEditorStore.getState()
        const payload = JSON.stringify({ 
          crew: current.crew, 
          initialInputs: current.initialInputs,
          workflow: { nodes: current.nodes, edges: current.edges } 
        })
        localStorage.setItem('axcrew-ui', payload)
      } catch {}
    }, 500)
  },

  onEdgesChange: changes => {
    set(state => ({ edges: applyEdgeChanges(changes, state.edges) }))
    // Auto-save on edge changes
    setTimeout(() => {
      try {
        const current = useEditorStore.getState()
        const payload = JSON.stringify({ 
          crew: current.crew, 
          initialInputs: current.initialInputs,
          workflow: { nodes: current.nodes, edges: current.edges } 
        })
        localStorage.setItem('axcrew-ui', payload)
      } catch {}
    }, 500)
  },

  onConnect: () => {
    // Connection handled in Canvas component with validation
  },

  setSelectedNodeId: nodeId => set({ selectedNodeId: nodeId }),

  importConfig: (json: any) => {
    // Minimal: accept ax-crew-ui-config format else agentConfig.json (crew only)
    if (json && json.workflow && Array.isArray(json.crew)) {
      const nodes = json.workflow.nodes as Node[]
      const edges = json.workflow.edges as Edge[]
      const crew = json.crew as AgentConfigUI[]
      const initialInputs = (json.initialInputs || []) as InitialInputsConfig[]
      const outputNodes = (json.outputNodes || []) as OutputNodeConfig[]
      set({ nodes, edges, crew, initialInputs, outputNodes })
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
      set({ crew, nodes, edges: [], initialInputs: [], outputNodes: [] })
    }
  },

  exportUiConfig: () => {
    const { nodes, edges, crew, initialInputs, outputNodes } = get()
    const json = JSON.stringify({ crew, initialInputs, outputNodes, workflow: { nodes, edges } }, null, 2)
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
          set({ 
          crew: parsed.crew, 
          initialInputs: parsed.initialInputs || [],
          outputNodes: parsed.outputNodes || [],
          nodes: parsed.workflow.nodes, 
          edges: parsed.workflow.edges 
        })
      }
    } catch {}
  },
  saveToLocalStorage: () => {
    try {
      const { crew, nodes, edges, initialInputs, outputNodes } = get()
      const payload = JSON.stringify({ crew, initialInputs, outputNodes, workflow: { nodes, edges } })
      localStorage.setItem('axcrew-ui', payload)
    } catch {}
  },
}))


