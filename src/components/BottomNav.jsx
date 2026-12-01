import { LayoutDashboard, HeartPulse, Wallet, FolderOpen } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
  { id: 'health', label: 'Saúde', icon: HeartPulse },
  { id: 'finance', label: 'Financeiro', icon: Wallet },
  { id: 'documents', label: 'Documentos', icon: FolderOpen },
]

export function BottomNav({ activeTab, onChangeTab, pendingHealthCount = 0 }) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 dark:bg-sanny-moss-900/95 backdrop-blur-md border-t border-sanny-moss-200/80 dark:border-sanny-moss-800 px-2 py-1.5 shadow-[0_-4px_20px_-6px_rgba(61,85,51,0.14)] transition-colors"
      aria-label="Navegação principal"
    >
      <div className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-sanny-moss-100/90 text-sanny-moss-700 dark:bg-sanny-moss-800 dark:text-sanny-peach-400'
                  : 'text-sanny-moss-500/80 dark:text-sanny-moss-300 hover:text-sanny-moss-700 dark:hover:text-sanny-cream hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800/50'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'scale-110 stroke-[2.3]' : 'stroke-[1.9]'
                  }`}
                />
                {id === 'health' && pendingHealthCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-sanny-peach-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-sanny-moss-900">
                    {pendingHealthCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] mt-1 font-semibold ${
                  isActive
                    ? 'text-sanny-moss-800 dark:text-sanny-cream'
                    : 'text-sanny-moss-600/80 dark:text-sanny-moss-300'
                }`}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
