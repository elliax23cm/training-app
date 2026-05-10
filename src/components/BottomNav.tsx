import { NavLink } from 'react-router-dom'

const nav = [
  {
    to: '/',
    label: 'Hem',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke={active ? 'currentColor' : 'currentColor'} strokeWidth={active ? 2 : 1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m3 9 9-7 9 7v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 22V12h6v10" />
      </svg>
    ),
  },
  {
    to: '/program',
    label: 'Program',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <rect x="3" y="4" width="18" height="18" rx="2" strokeLinecap="round" strokeLinejoin="round" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
      </svg>
    ),
  },
  {
    to: '/trana',
    label: 'Träna',
    icon: (_active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 6.5h11M6.5 17.5h11M4 12h16M6.5 6.5A2.5 2.5 0 0 0 4 9v6a2.5 2.5 0 0 0 2.5 2.5M17.5 6.5A2.5 2.5 0 0 1 20 9v6a2.5 2.5 0 0 1-2.5 2.5" />
      </svg>
    ),
    primary: true,
  },
  {
    to: '/progress',
    label: 'Progress',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 17 9 11l4 4 8-8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 6h7v7" />
      </svg>
    ),
  },
  {
    to: '/ovningar',
    label: 'Övningar',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h.01M15 9h.01M9 12h6M9 15h4" />
      </svg>
    ),
  },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 glass border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex h-[4.5rem] items-center">
        {nav.map(({ to, label, icon, primary }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 h-full tap-highlight
                 ${primary
                   ? 'relative'
                   : isActive
                     ? 'text-neon-cyan'
                     : 'text-white/40 hover:text-white/70'
                 }`
              }
            >
              {({ isActive }) =>
                primary ? (
                  /* Träna — glowing circle button */
                  <span
                    className={`flex flex-col items-center justify-center gap-1 -mt-5
                                w-14 h-14 rounded-full
                                ${isActive
                                  ? 'bg-neon-pink shadow-neon-pink text-white'
                                  : 'bg-gradient-miami shadow-neon-pink text-white'
                                }`}
                  >
                    {icon(isActive)}
                    <span className="text-[9px] font-mono font-medium leading-none">{label}</span>
                  </span>
                ) : (
                  <>
                    <span className={`transition-all duration-200 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(0,245,255,0.7)]' : ''}`}>
                      {icon(isActive)}
                    </span>
                    <span className="text-[10px] font-mono font-medium leading-none">{label}</span>
                    {isActive && (
                      <span className="absolute bottom-1.5 h-0.5 w-4 rounded-full bg-neon-cyan shadow-neon-cyan" />
                    )}
                  </>
                )
              }
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
