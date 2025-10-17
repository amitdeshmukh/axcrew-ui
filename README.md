# AxCrew UI (SPA)

## Run

```bash
npm install
npm run dev
```

## Import a sample

- From toolbar, click "Import JSON" and select `public/sample.ax-crew-ui-config.json`
- Add agents, connect nodes, edit in sidebar

## Export

- Export Config → `ax-crew-ui-config.json`
- Export AgentConfig → canonical `agentConfig.json`
- Export Program → downloads `program.ts` and `agentConfig.json`

## Notes

- Signatures validated with `@ax-llm/ax` (`s().validate()`).
- MCP section supports STDIO, HTTP SSE, and Streamable HTTP.
