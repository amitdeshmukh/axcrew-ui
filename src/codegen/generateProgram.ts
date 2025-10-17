import type { Edge, Node } from 'reactflow'
import type { AgentConfigUI } from '../store/useEditorStore'
import { parseSignature } from '../utils/signature'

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

export function generateProgram(nodes: Node[], edges: Edge[], crew: AgentConfigUI[]): string {
  const order = topoSort(nodes, edges)
  const idToName = new Map<string, string>()
  for (const a of crew) idToName.set(a.id, a.name)

  const decls = order.map(id => `  const ${idToName.get(id)} = crew.agents?.get('${idToName.get(id)}');`).join('\n')
  const guards = order.map(id => `  if (!${idToName.get(id)}) throw new Error('Agent ${idToName.get(id)} missing');`).join('\n')

  const callBlocks: string[] = []
  for (const id of order) {
    const name = idToName.get(id)!
    const agent = crew.find(a => a.id === id)!
    const sig = parseSignature(agent.signature)
    const incoming = edges.filter(e => e.target === id)
    const args: string[] = []
    for (const input of sig.inputs) {
      const match = incoming.find(e => e.targetHandle === input)
      if (match && match.source && match.sourceHandle) {
        const fromName = idToName.get(match.source)!
        args.push(`${input}: ${fromName}Response.${match.sourceHandle}`)
      } else {
        args.push(`${input}: initialInput.${input} // map in UI`)
      }
    }
    callBlocks.push(
      '    console.log(\'Executing ' + name + '...\');\n' +
      '    const ' + name + 'Response = await ' + name + '.forward({ ' + args.join(', ') + ' });'
    )
  }

  return (
`import { AxCrew } from '@amitdeshmukh/ax-crew'
import type { AxCrewConfig } from '@amitdeshmukh/ax-crew'
import * as fs from 'fs'
import * as path from 'path'

const config: AxCrewConfig = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'agentConfig.json'), 'utf-8'))

async function main() {
  const initialInput = {}
  console.log('Starting crew with initial input:', initialInput)

  const crew = new AxCrew(config)
  await crew.addAllAgents()

${decls}

${guards}

  try {
${callBlocks.join('\n\n')}

    console.log('\n--- Crew Final Output ---')
    console.log(${idToName.get(order[order.length - 1] || '')}Response)

    console.log('\n--- Crew Metrics ---')
    console.log('Crew Metrics:', JSON.stringify(crew.getCrewMetrics?.(), null, 2))
  } catch (error) {
    console.error('An error occurred during crew execution:', error)
  } finally {
    crew.destroy()
  }
}

main().catch(console.error)
`
  )
}


