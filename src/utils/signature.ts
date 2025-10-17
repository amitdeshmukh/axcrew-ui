import { s } from '@ax-llm/ax'

export type ParsedSignature = { inputs: string[]; outputs: string[] }

export function parseSignature(signature: string): ParsedSignature {
  try {
    const sig = s(signature)
    sig.validate()
    const inputs = sig.getInputs?.() || []
    const outputs = sig.getOutputs?.() || []
    return {
      inputs: inputs.map((i: any) => i.name).filter(Boolean),
      outputs: outputs.map((o: any) => o.name).filter(Boolean),
    }
  } catch {
    // Fallback to basic parsing if validation or helpers unavailable
    const parts = signature.split('->')
    if (parts.length !== 2) return { inputs: [], outputs: [] }
    const [left, right] = parts.map(s => s.trim())
    const parseSide = (side: string) =>
      side
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(tok => tok.split(':')[0]?.trim())
        .filter(Boolean)
    return { inputs: parseSide(left), outputs: parseSide(right) }
  }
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


