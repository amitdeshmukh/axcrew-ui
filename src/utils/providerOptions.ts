// Provider-specific options definitions
export type ProviderOptionsSchema = {
  [key: string]: {
    type: 'boolean' | 'number' | 'string' | 'object'
    description?: string
    default?: any
    nested?: ProviderOptionsSchema // For object types
  }
}

export const PROVIDER_OPTIONS: Record<string, ProviderOptionsSchema> = {
  'google-gemini': {
    codeExecution: {
      type: 'boolean',
      description: 'Enable code execution capabilities',
      default: false,
    },
    googleSearch: {
      type: 'boolean',
      description: 'Enable Google Search integration',
      default: false,
    },
    googleSearchRetrieval: {
      type: 'object',
      description: 'Google Search Retrieval configuration',
      nested: {
        mode: {
          type: 'string',
          description: 'Retrieval mode (e.g., MODE_DYNAMIC)',
          default: 'MODE_DYNAMIC',
        },
        dynamicThreshold: {
          type: 'number',
          description: 'Dynamic threshold value',
        },
      },
    },
    urlContext: {
      type: 'boolean',
      description: 'Enable URL context processing',
      default: false,
    },
    googleMaps: {
      type: 'object',
      description: 'Google Maps integration configuration',
    },
    retrievalConfig: {
      type: 'object',
      description: 'Retrieval configuration object',
    },
  },
  'openai': {
    store: {
      type: 'boolean',
      description: 'Store conversation for later retrieval',
      default: false,
    },
    // Note: webSearchOptions is typically in config, not options, but can be passed here
    webSearchOptions: {
      type: 'object',
      description: 'Web search options (usually set in config, but can be passed via options)',
      nested: {
        searchContextSize: {
          type: 'string',
          description: 'Context size: low, medium, high',
        },
      },
    },
  },
  'anthropic': {
    // Anthropic-specific options go here when available
  },
}

export function getProviderOptions(provider?: string): ProviderOptionsSchema {
  if (!provider) return {}
  return PROVIDER_OPTIONS[provider.toLowerCase()] || {}
}

export function getProviderOptionFields(provider?: string): string[] {
  return Object.keys(getProviderOptions(provider))
}

