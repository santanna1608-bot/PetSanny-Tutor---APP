import { useEffect, useState } from 'react'
import { Download, Share, Smartphone, X } from 'lucide-react'

const DISMISSED_KEY = 'petsanny_pwa_banner_dismissed_v1'

function isRunningStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function isIOSSafari() {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent || ''
  const isIOS = /iPad|iPhone|iPod/.test(ua)
  const isWebkit = /WebKit/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)
  return isIOS && isWebkit
}

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIOSHint, setShowIOSHint] = useState(false)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISSED_KEY) === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (isRunningStandalone() || dismissed) return

    if (isIOSSafari()) {
      setShowIOSHint(true)
    }

    function handleBeforeInstallPrompt(e) {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    function handleAppInstalled() {
      setDeferredPrompt(null)
      setShowIOSHint(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [dismissed])

  function handleDismiss() {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISSED_KEY, 'true')
    } catch {
      // Ignora erro de cota
    }
  }

  async function handleInstallClick() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setDeferredPrompt(null)
    }
  }

  if (dismissed || isRunningStandalone() || (!deferredPrompt && !showIOSHint)) {
    return null
  }

  return (
    <div className="rounded-2xl p-3 bg-white dark:bg-sanny-moss-900 border border-sanny-moss-200 dark:border-sanny-moss-700 shadow-xs flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-sanny-moss-100 dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-peach-400 flex items-center justify-center shrink-0">
        <Smartphone className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
          Instalar PetSanny Tutor no celular
        </p>
        {deferredPrompt ? (
          <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
            Acesse em tela cheia direto da sua tela inicial.
          </p>
        ) : (
          <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300 flex items-center gap-1 flex-wrap">
            No iPhone: toque em <Share className="w-3 h-3 inline text-sanny-peach-500" /> e depois em{' '}
            <strong>Adicionar à Tela de Início</strong>.
          </p>
        )}
      </div>

      {deferredPrompt && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="px-3 py-1.5 rounded-xl bg-sanny-moss-600 hover:bg-sanny-moss-700 text-sanny-cream text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Instalar</span>
        </button>
      )}

      <button
        type="button"
        onClick={handleDismiss}
        className="p-1.5 rounded-lg text-sanny-moss-400 hover:text-sanny-moss-700 dark:hover:text-sanny-cream cursor-pointer"
        aria-label="Fechar convite de instalação"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
