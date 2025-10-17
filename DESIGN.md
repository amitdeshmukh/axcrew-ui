# AxCrew UI - Design Document

This document outlines the design for a web-based user interface to visually create, configure, and connect AI agents for the AxCrew framework.

## 1. Overview

The AxCrew UI will be a React-based single-page application that allows users to build and visualize agent workflows. Users will be able to add agents to a canvas, configure their properties in a sidebar, and define relationships and data flow between them by connecting nodes. The final configuration can be exported as a JSON file compatible with the AxCrew library.

The primary goal is to simplify the creation of complex agent interactions by replacing manual JSON editing and imperative chaining with an intuitive, visual, drag-and-drop interface.

## 2. Core Features

-   **Visual Workflow Editor**: A canvas where agents are represented as nodes that can be moved, connected, and organized.
-   **Agent Configuration**: A context-aware sidebar that displays a form for editing the properties of a selected agent node.
-   **Node-Based Agent Creation**: Users can add new agents to the canvas from a palette of predefined types or a default template.
-   **Visual Chaining**: Users can draw connections between agent nodes to represent the flow of data (e.g., connecting the output of a "Planner" agent to the input of a "Manager" agent).
-   **Sub-Agent Relationships**: The UI will support defining sub-agent dependencies as part of an agent's configuration.
-   **Project Export**: Users can import an `agentConfig.json` file to visualize and edit it. The UI will provide separate options to export:
    1.  A valid `agentConfig.json` file with the crew's configuration.
    2.  A fully operational `program.ts` file that orchestrates the crew as designed in the visual editor.
-   **Code Generation**: The UI will automatically generate the TypeScript code for agent orchestration based on the visual connections.
-   **Real-time Validation**: The UI will provide feedback on invalid configurations or connections.

## 3. Tech Stack

-   **Frontend Framework**: React (with TypeScript)
-   **Diagramming/Graph Library**: React Flow
-   **State Management**: Zustand (for its simplicity and performance)
-   **UI Components**: A simple component library like Shadcn/UI or Material-UI for forms, dialogs, and sidebar elements.
-   **Styling**: Tailwind CSS

## 4. Architecture & Components

The application will be structured around a few key components:

#### `App.tsx`
The main application component. It will manage the overall layout, including the toolbar, canvas, and sidebar. It will also initialize the Zustand store.

#### `Toolbar.tsx`
-   **Description**: A top-level bar containing global actions.
-   **Responsibilities**:
    -   "Add Agent" button to create a new node on the canvas.
    -   "Import JSON" button to upload and parse an `agentConfig.json` file.
    -   "Export Config" button to generate and download the `agentConfig.json` file.
    -   "Export Program" button to generate and download the `program.ts` orchestration file.

#### `Canvas.tsx`
-   **Description**: The central part of the UI, powered by React Flow.
-   **Responsibilities**:
    -   Render the agent nodes and the edges (connections) between them.
    -   Handle user interactions like dragging nodes, creating connections, and selecting nodes.
    -   When a node is selected, it will update the global state to show its details in the sidebar.

#### `AgentNode.tsx`
-   **Description**: A custom React Flow node component to represent an agent.
-   **Responsibilities**:
    -   Display the agent's name and a summary of its function.
    -   Dynamically render input and output "handles" based on the agent's `signature` string (e.g., `task:string -> plan:string`). The UI will parse this signature to create one input handle named "task" and one output handle named "plan".
    -   Visually indicate its selection state.

#### `Sidebar.tsx`
-   **Description**: A panel that appears on the side of the canvas.
-   **Responsibilities**:
    -   Display the configuration form for the currently selected agent node. If no node is selected, it can show global settings or a welcome message.
    -   The form will contain fields for all agent properties: `name`, `description`, `signature`, `provider`, `providerKeyName`, `ai.model`, `examples`, `functions`, `agents` (sub-agents), etc.
    -   **MCP Server Configuration**: A dedicated section in the form for managing `mcpServers`. This section will allow users to:
        -   Add one or more MCP servers.
        -   For each server, specify a name (e.g., `filesystem`, `brave-search`).
        -   Select a transport type (STDIO, HTTP SSE, Streamable HTTP).
        -   Dynamically display the correct configuration fields based on the selected transport type (e.g., `command` and `args` for STDIO, `sseUrl` for HTTP SSE).
        -   Provide a simple key-value editor for environment variables (`env`).
    -   Changes made in the form will update the global state in real-time, causing the corresponding `AgentNode` to re-render if necessary.

## 5. State Management (Zustand)

We will use a central store to manage the state of the application. This avoids complex prop drilling and keeps the logic clean.

**Store Shape:**

```typescript
{
  nodes: Node[], // React Flow nodes
  edges: Edge[], // React Flow edges
  selectedNodeId: string | null,

  // Actions
  addNode: (agentConfig) => void,
  updateNodeConfig: (nodeId, newConfig) => void,
  onNodesChange: (changes) => void,
  onEdgesChange: (changes) => void,
  onConnect: (connection) => void,
  setSelectedNodeId: (nodeId) => void,
  importConfig: (jsonConfig) => void,
  exportConfig: () => string,
}
```

## 6. Data Model & Configuration

To support visual chaining, we need to extend the existing `agentConfig.json` format. The UI will read and write a file that includes both the agent definitions and the workflow information.

### Proposed `ax-crew-ui-config.json` Format

```json
{
  "crew": [
    {
      "id": "planner-1", // UI-specific ID
      "name": "Planner",
      "description": "Creates a plan to complete a task",
      "signature": "task:string -> plan:string",
      // ... other planner config
    },
    {
      "id": "manager-1",
      "name": "Manager",
      "description": "Executes a plan",
      "signature": "question:string, plan:string -> answer:string",
      // ... other manager config
    }
  ],
  "workflow": {
    "nodes": [
      {
        "id": "planner-1",
        "type": "agentNode",
        "position": { "x": 100, "y": 100 },
        "data": { "agentId": "planner-1" }
      },
      {
        "id": "manager-1",
        "type": "agentNode",
        "position": { "x": 400, "y": 100 },
        "data": { "agentId": "manager-1" }
      }
    ],
    "edges": [
      {
        "id": "edge-1",
        "source": "planner-1",
        "sourceHandle": "plan", // Output handle from Planner's signature
        "target": "manager-1",
        "targetHandle": "plan"  // Input handle for Manager's signature
      }
    ]
  }
}
```

### How it Works:

1.  **Import**: When a user imports a standard `agentConfig.json`, the UI will generate unique `id`s for each agent and create a default `workflow` layout.
2.  **Editing**: As the user moves nodes or connects them, the `workflow` object in the state is updated. Editing an agent's properties in the sidebar updates the corresponding object in the `crew` array.
3.  **Export**: The user will have two separate export options:
    a.  **Export Config**: Generates the `agentConfig.json` file by taking the `crew` array from the state (stripping out any UI-specific `id` fields) and triggers a download.
    b.  **Export Program**: Generates the `program.ts` file by interpreting the `workflow` object (nodes and edges) to create the agent chaining logic (see Section 8 for details) and triggers a download.

## 7. User Flow

1.  **Landing**: The user is presented with a blank canvas and a toolbar.
2.  **Add Agent**: The user clicks "Add Agent". A new `AgentNode` appears on the canvas, and the sidebar shows the default configuration for this new agent.
3.  **Configure Agent**: The user edits the agent's `name` to "Planner" and its `signature` to `task:string -> plan:string`. The `AgentNode` updates visually to show one input ("task") and one output ("plan").
4.  **Add Second Agent**: The user adds another agent, configures it as "Manager" with the signature `question:string, plan:string -> answer:string`.
5.  **Connect Agents**: The user drags a connection from the "plan" output handle of the "Planner" node to the "plan" input handle of the "Manager" node. An edge is created and stored in the state.
6.  **Export**: The user clicks "Export Config" to download the `agentConfig.json` file, and "Export Program" to download the `program.ts` file.

## 8. Code Generation Logic (`program.ts`)

This section details how the `program.ts` file will be dynamically generated from the application's state. The generated code will be heavily commented to explain each part.

**1. Static Header:**
The file will start with static imports and setup.

```typescript
import { AxCrew } from '@amitdeshmukh/ax-crew';
import type { AxCrewConfig } from '@amitdeshmukh/ax-crew';
import * as fs from 'fs';
import * as path from 'path';

// Load the configuration from the generated JSON file
const config: AxCrewConfig = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'agentConfig.json'), 'utf-8'));

async function main() {
  // A placeholder for the initial input to the workflow
  const initialInput = {
    topic: "Quantum Computing Benefits" // Example input
  };

  console.log(`Starting crew with initial input:`, initialInput);
```

**2. Crew Initialization:**
Next, it will initialize the crew and get references to all the agents defined in the graph.

```typescript
  // Initialize the crew
  const crew = new AxCrew(config);
  await crew.addAllAgents();

  // Get agent instances from the crew
  // This part is generated dynamically based on the nodes
  const planner = crew.agents?.get('Planner');
  const manager = crew.agents?.get('Manager');

  if (!planner || !manager) {
    throw new Error("One or more agents could not be initialized. Check your agentConfig.json.");
  }
```

**3. Orchestration Logic (Dynamic):**
This is the core of the generation. The generator will analyze the `workflow.edges` to build the execution chain. It will perform a topological sort of the nodes to ensure agents are called in the correct order.

-   **Inputs**: Nodes with no incoming connections are considered entry points. Their inputs will be taken from the `initialInput` object.
-   **Chaining**: For each edge, the output of the `source` node is mapped to the input of the `target` node.

*Example generated logic for the Planner -> Manager flow:*

```typescript
  try {
    // --- Workflow Execution ---

    // 1. Execute the Planner agent
    console.log('Executing Planner...');
    const plannerResponse = await planner.forward({
      task: initialInput.topic // Assuming 'topic' maps to 'task'
    });

    // 2. Execute the Manager agent, passing the output from the Planner
    console.log('Executing Manager...');
    const managerResponse = await manager.forward({
      question: initialInput.topic, // Can also use initial inputs
      plan: plannerResponse.plan     // Chained input from the previous step
    });

    // --- Final Output ---
    console.log('\n--- Crew Final Output ---');
    console.log(managerResponse.answer);

    // --- Metrics ---
    console.log('\n--- Crew Metrics ---');
    console.log("Planner Metrics:", JSON.stringify((planner as any).getMetrics?.(), null, 2));
    console.log("Manager Metrics:", JSON.stringify((manager as any).getMetrics?.(), null, 2));
    console.log("Crew Metrics:", JSON.stringify(crew.getCrewMetrics?.(), null, 2));

  } catch (error) {
    console.error("An error occurred during crew execution:", error);
  } finally {
    crew.destroy();
  }
}

main().catch(console.error);
```

**4. Input Mapping:**
The UI will need a simple way for the user to map the initial input fields (like `topic`) to the input handles of the starting nodes (like `task`). This could be a simple form in the global settings area of the sidebar.

