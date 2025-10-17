import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { useEditorStore } from './store/useEditorStore'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// simple autosave
const save = () => {
  try { useEditorStore.getState().saveToLocalStorage() } catch {}
}
window.addEventListener('beforeunload', save)



