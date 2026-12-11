import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store/appStore'
import { useStore } from './store/storeContext'
import { Layout } from './components/Layout'
import { Welcome } from './components/Welcome'
import { Dashboard } from './pages/Dashboard'
import { Placeholder } from './pages/Placeholder'
import { Progress } from './pages/Progress'

function NotFound() {
  return <Placeholder title="Page not found" version="a later version" description="That page doesn't exist." />
}

function AppRoutes() {
  const { state } = useStore()

  // First open: no name saved yet, so ask for it before showing the app.
  if (!state.name) return <Welcome />

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route
            path="roadmap"
            element={
              <Placeholder
                title="My Roadmap"
                version="V0.2"
                description="Your full learning roadmap with modules, topics and daily lessons."
              />
            }
          />
          <Route
            path="tutor"
            element={
              <Placeholder
                title="AI Tutor"
                version="V0.4"
                description="Chat with an AI tutor that knows the lesson you are on."
              />
            }
          />
          <Route
            path="resources"
            element={
              <Placeholder
                title="Resources"
                version="V0.3"
                description="Curated videos, articles and notebooks for each topic."
              />
            }
          />
          <Route path="progress" element={<Progress />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppRoutes />
    </StoreProvider>
  )
}
