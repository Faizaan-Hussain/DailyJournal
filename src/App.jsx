import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Journal from './pages/Journal'
import CalendarPage from './pages/CalendarPage'
import Album from './pages/Album'
import Timeline from './pages/Timeline'
import Reflections from './pages/Reflections'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:id" element={<Journal />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/album" element={<Album />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/reflections" element={<Reflections />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
