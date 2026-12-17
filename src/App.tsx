import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store/appStore'
import { useStore } from './store/storeContext'
import { Layout } from './components/Layout'
import { Welcome } from './components/Welcome'
import { Dashboard } from './pages/Dashboard'
import { Lesson } from './pages/Lesson'
import { Placeholder } from './pages/Placeholder'
import { Progress } from './pages/Progress'
import { Resources } from './pages/Resources'
import { Roadmap } from './pages/Roadmap'
import { Settings } from './pages/Settings'
import { Tutor } from './pages/Tutor'
import { Project } from './pages/Project'
import { Quiz } from './pages/Quiz'
import { Reflection } from './pages/Reflection'
import { PwaProvider, UpdateToast } from './pwa/updates'

const CodeSession = lazy(() => import('./pages/CodeSession').then((module) => ({ default: module.CodeSession })))

function CodeRoute() {
  return (
    <Suspense fallback={<p className="text-base text-muted">Opening the code session…</p>}>
      <CodeSession />
    </Suspense>
  )
}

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
          <Route path="roadmap" element={<Roadmap />} />
          <Route path="lesson/:id" element={<Lesson />} />
          <Route path="code/:exerciseId?" element={<CodeRoute />} />
          <Route path="tutor" element={<Tutor />} />
          <Route path="resources" element={<Resources />} />
          <Route path="progress" element={<Progress />} />
          <Route path="quiz/:kind/:id" element={<Quiz />} />
          <Route path="project/:id" element={<Project />} />
          <Route path="reflect/:lessonId?" element={<Reflection />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <PwaProvider>
        <AppRoutes />
        <UpdateToast />
      </PwaProvider>
    </StoreProvider>
  )
}
