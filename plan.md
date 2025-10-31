# AxCrew n8n‑style UI for configuring and chaining StatefulAxAgents

## Scope

- Visual editor in `axcrew-ui` to create/edit agents, connect outputs→inputs, with strict validation.
- Import/export canonical `agentConfig.json` and generate a runnable Node CLI `program.ts`.

## Tech & Libraries

- React + TypeScript, functional components; Tailwind; React Flow; Zustand; Zod; `@ax-llm/ax` for signature validation; optional Shadcn UI.

## Key Files (axcrew-ui)

- `src/App.tsx`: layout (toolbar + canvas + sidebar), responsive.
- `src/components/Toolbar.tsx`: Add/Import/Export buttons.
- `src/components/Canvas.tsx`: React Flow canvas; connection handlers.
- `src/components/nodes/AgentNode.tsx`: custom node with dynamic handles from signature.
- `src/components/Sidebar.tsx`: form for agent config (provider, ai.model, options, functions, agents, mcpServers, examples, definition/prompt).
- `src/state/store.ts`: Zustand store (nodes, edges, selectedNodeId, actions).
- `src/lib/signature.ts`: parse/validate signatures; expose input/output ports + types.
- `src/lib/validation.ts`: Zod schemas (UI config, AgentConfig parity with `AxCrewConfig`).
- `src/lib/exporters/config.ts`: derive canonical `agentConfig.json` (strip UI ids).
- `src/lib/exporters/program.ts`: TS code generator for `program.ts`.
- `public/sample.ax-crew-ui-config.json`: sample with workflow.

## Data Model

- UI JSON: `{ crew: AgentConfigWithId[], workflow: { nodes[], edges[] } }` where each agent has `id` for canvas; edges store `source`, `sourceHandle`, `target`, `targetHandle`.
- Exported Config: canonical `AxCrewConfig` (no UI ids). Functions and MCP servers persist.

## Validation (strict)

- Zod validation for agents and UI config (align to `ax-crew/src/types.ts`).
- Signature validation via `@ax-llm/ax` and parser; allowed port types: string | number | boolean | json.
- Connection rules:
  - Types must match: output.type === input.type.
  - Target handle receives at most one incoming edge.
  - No edges to unknown handles; no self‑loops; enforce DAG (cycle detection on connect).
  - On violation: block connection with toast + inline error; export disabled until resolved.

## Exports

- Export Config: write `agentConfig.json` derived from current agents.
- Export Program: generate `program.ts` that reads `./agentConfig.json`, initializes `AxCrew`, topo‑sorts workflow, executes agents in order, maps outputs→inputs, prints sink node outputs and metrics.

Small generated header (illustrative):

```ts
import 'dotenv/config';
import { AxCrew, AxCrewFunctions } from '@amitdeshmukh/ax-crew';
import fs from 'fs'; import path from 'path';
const config = JSON.parse(fs.readFileSync(path.resolve(__dirname,'agentConfig.json'),'utf-8'));
```

## Orchestration Logic

- Build graph from `workflow` edges; topological sort.
- Entry nodes (no incoming edges) read inputs from `initialInput` mapping configurable in UI; outputs fan‑out to downstream inputs.
- For each node: compute call args from mapped upstream outputs and initial inputs; call `await agent.forward(args)`.
- Sinks: display their responses; include crew + per‑agent metrics.
- If any required input lacks a mapping, program generation is blocked with actionable errors in UI.

## Responsive UX

- Canvas flex layout with collapsible sidebar; mobile: stacked (toolbar → canvas → sidebar drawer).
- Keyboard shortcuts: delete node/edge, zoom, fit view.

## Import Flow

- Import canonical `agentConfig.json`: auto‑assign ids, infer default handles from signatures, auto‑layout, empty workflow edges.
- Optional: import full UI JSON with workflow to restore a project.

## Notes

- Uses only functional React; zsh/mac compatible scripts; program runs with `tsx program.ts` or `ts-node`.