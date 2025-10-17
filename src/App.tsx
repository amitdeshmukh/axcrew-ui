import Layout from './components/Layout'
import Canvas from './components/Canvas'
import Sidebar from './components/Sidebar'
import { useEffect } from 'react'
import { useEditorStore } from './store/useEditorStore'
import LeftPanel from './components/LeftPanel'

function App() {
  const load = useEditorStore(s => s.loadFromLocalStorage)
  useEffect(() => { load() }, [load])
  return (
    <Layout
      left={<LeftPanel />}
      center={<Canvas />}
      right={<Sidebar />}
    />
  )
}

export default App


