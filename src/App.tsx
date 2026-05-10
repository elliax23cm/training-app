import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { ProfileProvider, useProfile } from '@/contexts/ProfileContext'
import Layout from '@/components/Layout'

import Welcome      from '@/pages/Welcome'
import Auth         from '@/pages/Auth'
import Onboarding   from '@/pages/Onboarding'
import Hem          from '@/pages/Hem'
import Program      from '@/pages/Program'
import Trana        from '@/pages/Trana'
import Progress     from '@/pages/Progress'
import Ovningar     from '@/pages/Ovningar'
import WorkoutDetail from '@/pages/WorkoutDetail'

function Spinner() {
  return (
    <div className="min-h-dvh bg-surface flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-neon-cyan/30 border-t-neon-cyan animate-spin" />
    </div>
  )
}

function AppRoutes() {
  const { session, loading: authLoading } = useAuth()
  const { profile, loading: profileLoading } = useProfile()

  // Wait for both auth and profile to resolve
  if (authLoading || (session && profileLoading)) return <Spinner />

  // ── Not logged in ────────────────────────────────────────
  if (!session) {
    return (
      <Routes>
        <Route path="/"      element={<Welcome />} />
        <Route path="/auth"  element={<Auth />} />
        <Route path="*"      element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  // ── Logged in, needs onboarding ──────────────────────────
  if (!profile?.completed_onboarding) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*"           element={<Navigate to="/onboarding" replace />} />
      </Routes>
    )
  }

  // ── Logged in, profile complete ──────────────────────────
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index           element={<Hem />} />
        <Route path="program"  element={<Program />} />
        <Route path="trana"    element={<Trana />} />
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
        <ProfileProvider>
          <AppRoutes />
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
