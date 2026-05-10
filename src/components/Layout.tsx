import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'

export default function Layout() {
  return (
    <div className="min-h-dvh bg-surface">
      <main className="animate-fade-in">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
