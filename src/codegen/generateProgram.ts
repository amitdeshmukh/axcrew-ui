import type { Edge, Node } from 'reactflow'
import type { AgentConfigUI, InitialInputsConfig, OutputNodeConfig } from '../store/useEditorStore'
import { parseSignature } from '../utils/signature'
import { generateAgentConfig } from './generateAgentConfig'

function topoSort(nodes: Node[], edges: Edge[]): string[] {
  const indeg = new Map<string, number>()
  const adj = new Map<string, string[]>()
  nodes.forEach(n => { indeg.set(n.id, 0); adj.set(n.id, []) })
  edges.forEach(e => {
    if (!e.source || !e.target) return
    indeg.set(e.target, (indeg.get(e.target) || 0) + 1)
    adj.get(e.source)!.push(e.target)
  })
  const q: string[] = []
  indeg.forEach((d, id) => { if (d === 0) q.push(id) })
  const order: string[] = []
  while (q.length) {
    const u = q.shift()!
    order.push(u)
    for (const v of adj.get(u) || []) {
      indeg.set(v, (indeg.get(v) || 0) - 1)
      if ((indeg.get(v) || 0) === 0) q.push(v)
    }
  }
  return order
}

export function generateProgram(
  nodes: Node[], 
  edges: Edge[], 
  crew: AgentConfigUI[],
  initialInputs: InitialInputsConfig[] = [],
  outputNodes: OutputNodeConfig[] = []
): string {
  const order = topoSort(nodes.filter(n => crew.some(a => a.id === n.id)), edges)
  const idToName = new Map<string, string>()
  for (const a of crew) idToName.set(a.id, a.name)
  
  // Map initial inputs node IDs to their configs
  const initialInputsMap = new Map<string, InitialInputsConfig>()
  for (const ip of initialInputs) initialInputsMap.set(ip.id, ip)

  const decls = order.map(id => `  const ${idToName.get(id)} = crewInstance.agents?.get('${idToName.get(id)}');`).join('\n')
  const guards = order.map(id => `  if (!${idToName.get(id)}) throw new Error('Agent ${idToName.get(id)} missing');`).join('\n')

  const callBlocks: string[] = []
  const initialInputValues = new Map<string, string>() // field name -> value or variable name
  
  for (const id of order) {
    const name = idToName.get(id)!
    const agent = crew.find(a => a.id === id)!
    const sig = parseSignature(agent.signature)
    const incoming = edges.filter(e => e.target === id)
    const args: string[] = []
    
    for (const input of sig.inputs) {
      const match = incoming.find(e => e.targetHandle === input.name)
      if (match && match.source && match.sourceHandle) {
        // Check if source is an initial inputs node
        const srcInitialInputs = initialInputsMap.get(match.source)
        if (srcInitialInputs) {
          const output = srcInitialInputs.outputs.find(o => o.name === match.sourceHandle)
          if (output?.value) {
            // Use the value from initial inputs
            const value = output.type === 'string' 
              ? `'${output.value.replace(/'/g, "\\'")}'`
              : output.type === 'number'
              ? output.value
              : output.type === 'boolean'
              ? output.value
              : output.value // json - keep as is
            args.push(`      ${input.name}: ${value}`)
          } else {
            // Use variable name
            const varName = `${srcInitialInputs.name.replace(/\s+/g, '_')}_${match.sourceHandle}`
            initialInputValues.set(varName, output?.value || `''`)
            args.push(`      ${input.name}: ${varName}`)
          }
        } else {
          // Regular agent-to-agent connection
          const fromName = idToName.get(match.source)!
          args.push(`      ${input.name}: ${fromName}Response.${match.sourceHandle}`)
        }
      } else {
        // This input is not connected - will need manual value or throw error
        args.push(`      ${input.name}: undefined // TODO: Provide value for unconnected input`)
      }
    }
    
    if (args.length === 0) {
      // No inputs required, pass empty object
      callBlocks.push(
        '    console.log(\'Executing ' + name + '...\');\n' +
        '    const ' + name + 'Response = await ' + name + '.forward({});'
      )
    } else {
      callBlocks.push(
        '    console.log(\'Executing ' + name + '...\');\n' +
        '    const ' + name + 'Response = await ' + name + '.forward({\n' +
        args.join(',\n') + '\n    });'
      )
    }
  }

  // Build initial input object from initial inputs connections
  const initialInputObj = initialInputValues.size > 0
    ? `{\n${Array.from(initialInputValues.entries()).map(([name, value]) => `  ${name}: ${value},`).join('\n')}\n}`
    : '{}'

  // Determine output nodes and agent sink nodes
  const outputNodeMap = new Map<string, OutputNodeConfig>()
  for (const op of outputNodes) outputNodeMap.set(op.id, op)
  
  const outputNodeIds = new Set(outputNodes.map(op => op.id))
  const outputNodeEdges = edges.filter(e => outputNodeIds.has(e.target))
  
  // Collect outputs from output nodes
  const outputNodeDisplays: string[] = []
  for (const op of outputNodes) {
    const incomingEdges = edges.filter(e => e.target === op.id)
    if (incomingEdges.length > 0) {
      const outputVars = incomingEdges.map(edge => {
        const srcAgent = crew.find(a => a.id === edge.source)
        if (!srcAgent) return null
        const srcName = idToName.get(edge.source)!
        return `      ${edge.targetHandle}: ${srcName}Response.${edge.sourceHandle}`
      }).filter(Boolean)
      
      if (outputVars.length > 0) {
        outputNodeDisplays.push(
          `    const ${op.name.replace(/\s+/g, '_')}Output = {\n${outputVars.join(',\n')}\n    }`
        )
        outputNodeDisplays.push(`    console.log('${op.name} output:', ${op.name.replace(/\s+/g, '_')}Output)`)
      }
    }
  }
  
  // Also include agent sink nodes (agents with no outgoing edges that aren't connected to output nodes)
  const sinkNodes = order.filter(id => {
    const hasOutgoing = edges.some(e => e.source === id && !outputNodeIds.has(e.target))
    return !hasOutgoing && !edges.some(e => e.source === id && outputNodeIds.has(e.target))
  })
  
  const agentOutputDisplay = sinkNodes.length > 0
    ? sinkNodes.map(id => {
        const name = idToName.get(id)!
        return `    console.log('${name} output:', ${name}Response)`
      }).join('\n')
    : ''
  
  const outputDisplay = [...outputNodeDisplays, agentOutputDisplay].filter(Boolean).join('\n') || 
    `    console.log('Final output:', ${idToName.get(order[order.length - 1] || '') || 'null'}Response)`

  // Generate the crew config JSON and embed it
  const crewConfigJson = generateAgentConfig(crew)
  
  return (
`import { AxCrew } from '@amitdeshmukh/ax-crew'
import type { AxCrewConfig } from '@amitdeshmukh/ax-crew'

export const crew: AxCrewConfig = ${crewConfigJson} as AxCrewConfig

async function main() {
  // TODO: Customize initial inputs for entry nodes
  const initialInput = ${initialInputObj}
  console.log('Starting crew with initial input:', initialInput)

  const crewInstance = new AxCrew(crew)
  await crewInstance.addAllAgents()

${decls}

${guards}

  try {
${callBlocks.join('\n\n')}

    console.log('\n--- Crew Final Outputs ---')
${outputDisplay}

    console.log('\n--- Crew Metrics ---')
    const metrics = crewInstance.getCrewMetrics?.()
    if (metrics) {
      console.log('Crew Metrics:', JSON.stringify(metrics, null, 2))
    }
  } catch (error) {
    console.error('An error occurred during crew execution:', error)
    throw error
  } finally {
    crewInstance.destroy?.()
  }
}

main().catch(console.error)
`
  )
}


