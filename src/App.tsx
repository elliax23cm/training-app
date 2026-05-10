import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import Layout from '@/components/Layout'
import Auth from '@/pages/Auth'
import Hem from '@/pages/Hem'
import Program from '@/pages/Program'
import Trana from '@/pages/Trana'
import Progress from '@/pages/Progress'
import Ovningar from '@/pages/Ovningar'
import WorkoutDetail from '@/pages/WorkoutDetail'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-dvh bg-surface flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-neon-cyan/30 border-t-neon-cyan animate-spin" />
      </div>
    )
  }

  return session ? <>{children}</> : <Navigate to="/auth" replace />
}

function AppRoutes() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-dvh bg-surface flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-neon-cyan/30 border-t-neon-cyan animate-spin" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/auth" element={session ? <Navigate to="/" replace /> : <Auth />} />

      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<Hem />} />
        <Route path="program" element={<Program />} />
        <Route path="trana" element={<Trana />} />
        <Route path="progress" element={<Progress />} />
        <Route path="ovningar" element={<Ovningar />} />
        <Route path="pass/:id" element={<WorkoutDetail />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
