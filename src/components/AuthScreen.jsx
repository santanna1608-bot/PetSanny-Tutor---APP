import { useState } from 'react'
import { Lock, Mail, Moon, Sun, ArrowRight, Sparkles } from 'lucide-react'
import logoPetSanny from '../assets/logo-petsanny.png'
import { supabase } from '../lib/supabase'

function translateAuthError(message = '') {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha inválidos.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar (verifique sua caixa de entrada).'
  }
  if (lower.includes('user already registered')) {
    return 'Este e-mail já possui cadastro. Tente fazer login.'
  }
  if (lower.includes('password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.'
  }
  return message || 'Não foi possível autenticar. Tente novamente.'
}

export function AuthScreen({
  theme,
  onToggleTheme,
  onUseDemoMode,
}) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!supabase) return
    setErrorMsg('')
    setInfoMsg('')
    setLoading(true)

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })
        if (error) throw error
        if (!data.session) {
          setInfoMsg(
            'Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.'
          )
          setMode('login')
        }
      }
    } catch (err) {
      setErrorMsg(translateAuthError(err?.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sanny-moss-100/80 via-sanny-moss-50 to-sanny-peach-100/40 dark:from-sanny-moss-950 dark:via-sanny-moss-950 dark:to-sanny-moss-900 flex items-center justify-center p-4 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-3xl p-6 shadow-xl border border-sanny-moss-200/80 dark:border-sanny-moss-800 relative">
        <button
          type="button"
          onClick={onToggleTheme}
          className="absolute top-5 right-5 p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
          aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Marca */}
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src={logoPetSanny}
            alt="Logo PetSanny"
            className="w-20 h-20 rounded-2xl object-cover shadow-md ring-2 ring-sanny-moss-200 dark:ring-sanny-moss-700 mb-3"
          />
          <div className="flex items-center gap-1.5">
            <h1 className="font-brand text-2xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
              PetSanny
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-sanny-moss-600 text-sanny-cream dark:bg-sanny-peach-400 dark:text-sanny-moss-950">
              Tutor
            </span>
          </div>
          <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300 mt-1">
            Acesse como <strong>Tutor</strong> ou <strong>Administrador</strong> para gerenciar pets e assinaturas.
          </p>
        </div>

        {/* Alternador Entrar / Criar Conta */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-sanny-moss-50 dark:bg-sanny-moss-950/80 border border-sanny-moss-200/70 dark:border-sanny-moss-800 mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setErrorMsg('')
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                : 'text-sanny-moss-700 dark:text-sanny-moss-300'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setErrorMsg('')
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                : 'text-sanny-moss-700 dark:text-sanny-moss-300'
            }`}
          >
            Criar Conta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
              E-mail do Tutor
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-sanny-moss-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-sanny-moss-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}

          {infoMsg && (
            <p className="text-xs font-semibold text-sanny-moss-800 dark:text-sanny-peach-200 bg-sanny-moss-100 dark:bg-sanny-moss-800 border border-sanny-moss-200 dark:border-sanny-moss-700 px-3 py-2 rounded-xl">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {loading
                ? 'Conectando...'
                : mode === 'login'
                  ? 'Entrar no PetSanny Tutor'
                  : 'Cadastrar e Começar'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-sanny-moss-100 dark:border-sanny-moss-800 text-center">
          <button
            type="button"
            onClick={onUseDemoMode}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sanny-moss-700 dark:text-sanny-peach-400 hover:underline cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Testar sem login (modo local offline)</span>
          </button>
        </div>
      </div>
    </div>
  )
}
