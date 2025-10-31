import { z } from 'zod'

export const MCPStdioSchema = z.object({
  command: z.string().min(1, 'command is required'),
  args: z.array(z.string()).optional(),
  env: z.record(z.string()).optional(),
})

export const MCPHTTPSSESchema = z.object({
  sseUrl: z.string().url('sseUrl must be a valid URL'),
})

export const MCPStreamableHTTPSchema = z.object({
  mcpEndpoint: z.string().url('mcpEndpoint must be a valid URL'),
  options: z.record(z.any()).optional(),
})

export const MCPSchema = z.record(
  z.union([MCPStdioSchema, MCPHTTPSSESchema, MCPStreamableHTTPSchema])
)

export const AgentSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'name is required'),
  description: z.string().optional(),
  signature: z.string().min(1, 'signature is required'),
  provider: z.string().min(1, 'provider is required').optional(),
  providerKeyName: z.string().optional(),
  definition: z.string().min(100, 'definition must be at least 100 characters').optional(),
  prompt: z.string().optional(),
  apiURL: z.string().url('apiURL must be a valid URL').optional(),
  providerArgs: z.record(z.any()).optional(),
  ai: z
    .object({
      model: z.string().min(1, 'model is required'),
      temperature: z.number().min(0).max(2).optional(),
    })
    .partial({ temperature: true })
    .optional(),
  options: z.record(z.any()).optional(),
  functions: z.array(z.string()).optional(),
  agents: z.array(z.string()).optional(),
  examples: z.array(z.record(z.any())).optional(),
  mcpServers: MCPSchema.optional(),
})

export type AgentValidationErrors = Record<string, string>

export function validateAgent(data: unknown): { ok: boolean; errors: AgentValidationErrors } {
  const parsed = AgentSchema.safeParse(data)
  if (parsed.success) return { ok: true, errors: {} }
  const errors: AgentValidationErrors = {}
  for (const issue of parsed.error.issues) {
    const path = issue.path.join('.') || 'root'
    errors[path] = issue.message
  }
  return { ok: false, errors }
}


