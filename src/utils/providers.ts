// Common providers supported by Ax
export const SUPPORTED_PROVIDERS = new Set([
  'openai',
  'azure-openai',
  'anthropic',
  'google-gemini',
  'google-vertex-ai',
  'openrouter',
  'together',
  'ollama',
  'groq',
  'mistral',
  'cohere',
  'xai',
])

export function suggestProviderKeyName(provider: string): string | null {
  const keyMap: Record<string, string> = {
    'openai': 'OPENAI_API_KEY',
    'azure-openai': 'AZURE_OPENAI_API_KEY',
    'anthropic': 'ANTHROPIC_API_KEY',
    'google-gemini': 'GEMINI_API_KEY',
    'google-vertex-ai': 'GOOGLE_VERTEX_AI_API_KEY',
    'openrouter': 'OPENROUTER_API_KEY',
    'together': 'TOGETHER_API_KEY',
    'ollama': 'OLLAMA_API_KEY',
    'groq': 'GROQ_API_KEY',
    'mistral': 'MISTRAL_API_KEY',
    'cohere': 'COHERE_API_KEY',
    'xai': 'XAI_API_KEY',
  }
  return keyMap[provider.toLowerCase()] || null
}

export type SupportedProvider = string


