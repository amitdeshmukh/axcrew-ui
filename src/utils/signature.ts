import { s } from '@ax-llm/ax'

export type FieldInfo = {
  name: string
  type: 'string' | 'number' | 'boolean' | 'json'
}

export type ParsedSignature = {
  inputs: FieldInfo[]
  outputs: FieldInfo[]
}

function normalizeType(typeName: string): 'string' | 'number' | 'boolean' | 'json' {
  const lower = typeName.toLowerCase()
  if (lower === 'number' || lower === 'int' || lower === 'float') return 'number'
  if (lower === 'boolean' || lower === 'bool') return 'boolean'
  if (lower === 'json' || lower === 'object') return 'json'
  return 'string' // default to string
}

export function parseSignature(signature: string): ParsedSignature {
  try {
    const sig = s(signature)
    sig.validate()
    const inputFields = sig.getInputFields?.() || []
    const outputFields = sig.getOutputFields?.() || []
    return {
      inputs: inputFields.map((f: any) => ({
        name: f.name || '',
        type: normalizeType(f.type?.name || 'string'),
      })).filter((f: FieldInfo) => f.name),
      outputs: outputFields.map((f: any) => ({
        name: f.name || '',
        type: normalizeType(f.type?.name || 'string'),
      })).filter((f: FieldInfo) => f.name),
    }
  } catch {
    // Fallback to basic parsing if validation or helpers unavailable
    const parts = signature.split('->')
    if (parts.length !== 2) return { inputs: [], outputs: [] }
    const [left, right] = parts.map(s => s.trim())
    const parseSide = (side: string): FieldInfo[] =>
      side
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(tok => {
          const [name, typeStr] = tok.split(':').map(x => x.trim())
          return {
            name: name || '',
            type: normalizeType(typeStr || 'string'),
          }
        })
        .filter(f => f.name)
    return { inputs: parseSide(left), outputs: parseSide(right) }
  }
}

export function getFieldType(signature: string, fieldName: string, isInput: boolean): 'string' | 'number' | 'boolean' | 'json' | null {
  const parsed = parseSignature(signature)
  const fields = isInput ? parsed.inputs : parsed.outputs
  const field = fields.find(f => f.name === fieldName)
  return field?.type || null
}

export function validateSignature(signature: string): string | null {
  try {
    const sig = s(signature)
    sig.validate()
    return null
  } catch (e) {
    return (e as Error).message || 'Invalid signature'
  }
}


