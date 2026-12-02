import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  Database,
  Gift,
  HelpCircle,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  PawPrint,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import logoPetSanny from '../assets/logo-petsanny.png'
import { PetAvatar } from './PetAvatar'
import { TutorialModal } from './TutorialModal'
import {
  SUBSCRIPTION_PLANS,
  getMonthlyRecurringAmount,
  getPlanDurationDays,
  getPlanPeriodLabel,
} from '../data/subscriptionPlans'
import {
  FREE_ACCESS_PLAN,
  PAYMENT_METHODS,
  deleteSubscriptionPaymentAdmin,
  fetchAllSubscriptionsAdmin,
  grantFreeAccessAdmin,
  recordSubscriptionPaymentAdmin,
  revokeFreeAccessAdmin,
  updateSubscriptionAdmin,
  updateTutorWhatsappAdmin,
} from '../services/supabaseService'
import {
  addDaysISO,
  formatCurrencyBRL,
  formatDateBR,
  getCurrentMonthKey,
  getDaysDiffFromToday,
  toLocalISODate,
} from '../utils/dateUtils'

const STATUS_OPTIONS = ['Ativo', 'Pendente', 'Cancelado']

const STATUS_BAR_COLORS = {
  Ativo: 'bg-sanny-moss-600 dark:bg-sanny-moss-400',
  Pendente: 'bg-sanny-peach-500 dark:bg-sanny-peach-400',
  Cancelado: 'bg-rose-500 dark:bg-rose-400',
}

function getStatusBadgeClass(status) {
  if (status === 'Ativo') {
    return 'bg-sanny-moss-100 text-sanny-moss-800 border-sanny-moss-200 dark:bg-sanny-moss-800 dark:text-sanny-moss-100 dark:border-sanny-moss-700'
  }
  if (status === 'Pendente') {
    return 'bg-sanny-peach-100 text-sanny-peach-600 border-sanny-peach-200 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 dark:border-sanny-peach-500/30'
  }
  return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
}

function isDueSoonOrOverdue(sub) {
  if (sub.planStatus === 'Cancelado') return false
  if (sub.tutorFreeAccess || sub.planPrice === 0) return false
  if (sub.planStatus === 'Pendente') return true
  const diff = getDaysDiffFromToday(sub.nextRenewal)
  return diff <= 7
}

function sanitizePhoneBR(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('55') && digits.length >= 12) return digits
  return `55${digits}`
}

function buildReminderMessage(sub) {
  const daysLeft = getDaysDiffFromToday(sub.nextRenewal)
  const dueText =
    daysLeft < 0
      ? `venceu em ${formatDateBR(sub.nextRenewal)}`
      : daysLeft === 0
        ? `vence hoje (${formatDateBR(sub.nextRenewal)})`
        : `vence em ${formatDateBR(sub.nextRenewal)}`

  return `Olá! Aqui é da equipe PetSanny. Passando para lembrar que a assinatura ${sub.planName} do(a) ${sub.petName} (${formatCurrencyBRL(sub.planPrice)}) ${dueText}. Podemos ajudar com a renovação?`
}

export function AdminDashboard({
  userEmail,
  theme,
  onToggleTheme,
  onSignOut,
  onSwitchToTutorView,
}) {
  const [subscriptions, setSubscriptions] = useState([])
  const [payments, setPayments] = useState([])
  const [tutors, setTutors] = useState([])
  const [freeAccessList, setFreeAccessList] = useState([])
  const [totalTutors, setTotalTutors] = useState(0)
  const [financeReady, setFinanceReady] = useState(true)
  const [freeAccessReady, setFreeAccessReady] = useState(true)
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [activeSection, setActiveSection] = useState('subscriptions')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todas')

  // Acesso Livre (Cortesia)
  const [freeEmail, setFreeEmail] = useState('')
  const [freeNotes, setFreeNotes] = useState('')
  const [savingFreeAccess, setSavingFreeAccess] = useState(false)
  const [freeFeedback, setFreeFeedback] = useState('')
  const [showAdminTutorial, setShowAdminTutorial] = useState(false)

  // Modal de cobrança WhatsApp
  const [whatsappModalSub, setWhatsappModalSub] = useState(null)
  const [whatsappInput, setWhatsappInput] = useState('')
  const [whatsappMessage, setWhatsappMessage] = useState('')
  const [copiedMsg, setCopiedMsg] = useState(false)

  // Modal de renovação + registro de fatura
  const [renewModalSub, setRenewModalSub] = useState(null)
  const [renewAmount, setRenewAmount] = useState('')
  const [renewMethod, setRenewMethod] = useState('Pix')
  const [renewDate, setRenewDate] = useState(toLocalISODate())
  const [renewNotes, setRenewNotes] = useState('')
  const [submittingRenew, setSubmittingRenew] = useState(false)

  // Lançamento manual de pagamento na aba Pagamentos
  const [showNewPaymentForm, setShowNewPaymentForm] = useState(false)
  const [manualPetId, setManualPetId] = useState('')
  const [manualAmount, setManualAmount] = useState('')
  const [manualMethod, setManualMethod] = useState('Pix')
  const [manualDate, setManualDate] = useState(toLocalISODate())
  const [manualNotes, setManualNotes] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const result = await fetchAllSubscriptionsAdmin()
      setSubscriptions(result.subscriptions)
      setPayments(result.payments)
      setTutors(result.tutors || [])
      setFreeAccessList(result.freeAccessList || [])
      setTotalTutors(result.totalTutors)
      setFinanceReady(result.financeMigrationReady)
      setFreeAccessReady(result.freeAccessReady)
      if (!manualPetId && result.subscriptions.length > 0) {
        setManualPetId(result.subscriptions[0].id)
        setManualAmount(String(result.subscriptions[0].planPrice))
      }
    } catch (err) {
      setErrorMsg(
        err?.message ||
          'Erro ao carregar assinaturas. Verifique se supabase/migration_admin.sql foi executado.'
      )
    } finally {
      setLoading(false)
    }
  }, [manualPetId])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleUpdateSub(petId, updates) {
    setSavingId(petId)
    setErrorMsg('')
    try {
      const updated = await updateSubscriptionAdmin(petId, updates)
      setSubscriptions((prev) =>
        prev.map((item) =>
          item.id === petId
            ? {
                ...item,
                planName: updated.plan_name,
                planStatus: updated.plan_status,
                planPrice: Number(updated.plan_price),
                nextRenewal: updated.next_renewal,
              }
            : item
        )
      )
    } catch (err) {
      setErrorMsg(err?.message || 'Não foi possível atualizar a assinatura.')
    } finally {
      setSavingId(null)
    }
  }

  function openRenewModal(sub) {
    setRenewModalSub(sub)
    setRenewAmount(String(sub.planPrice))
    setRenewMethod('Pix')
    setRenewDate(toLocalISODate())
    setRenewNotes(`Renovação ${getPlanPeriodLabel(sub.planName)}`)
  }

  async function handleConfirmRenew(e) {
    e.preventDefault()
    if (!renewModalSub) return
    setSubmittingRenew(true)
    setErrorMsg('')

    try {
      const daysLeft = getDaysDiffFromToday(renewModalSub.nextRenewal)
      const baseDate =
        daysLeft > 0
          ? new Date(`${renewModalSub.nextRenewal}T00:00:00`)
          : new Date()
      const nextRenewalDate = addDaysISO(
        getPlanDurationDays(renewModalSub.planName),
        baseDate
      )

      await handleUpdateSub(renewModalSub.id, {
        planStatus: 'Ativo',
        nextRenewal: nextRenewalDate,
      })

      if (financeReady) {
        const parsedAmount = parseFloat(String(renewAmount).replace(',', '.')) || renewModalSub.planPrice
        await recordSubscriptionPaymentAdmin({
          petId: renewModalSub.id,
          userId: renewModalSub.userId,
          planName: renewModalSub.planName,
          amount: parsedAmount,
          method: renewMethod,
          paidAt: renewDate,
          notes: renewNotes.trim() || `Renovação ${getPlanPeriodLabel(renewModalSub.planName)}`,
        })
        await loadData()
      }

      setRenewModalSub(null)
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao registrar renovação e pagamento.')
    } finally {
      setSubmittingRenew(false)
    }
  }

  async function handleAddManualPayment(e) {
    e.preventDefault()
    const targetSub = subscriptions.find((s) => s.id === manualPetId)
    const parsedAmount = parseFloat(String(manualAmount).replace(',', '.'))
    if (!targetSub || !parsedAmount || parsedAmount <= 0) return

    setErrorMsg('')
    try {
      await recordSubscriptionPaymentAdmin({
        petId: targetSub.id,
        userId: targetSub.userId,
        planName: targetSub.planName,
        amount: parsedAmount,
        method: manualMethod,
        paidAt: manualDate,
        notes: manualNotes.trim() || 'Fatura registrada manualmente',
      })
      setManualNotes('')
      setShowNewPaymentForm(false)
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao registrar fatura.')
    }
  }

  async function handleDeletePayment(paymentId) {
    setErrorMsg('')
    try {
      await deleteSubscriptionPaymentAdmin(paymentId)
      setPayments((prev) => prev.filter((p) => p.id !== paymentId))
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao remover pagamento.')
    }
  }

  async function handleGrantFreeAccess(e) {
    e.preventDefault()
    if (!freeEmail.trim()) return
    setSavingFreeAccess(true)
    setErrorMsg('')
    setFreeFeedback('')
    try {
      await grantFreeAccessAdmin(freeEmail, freeNotes)
      setFreeFeedback(`Acesso livre concedido para ${freeEmail.trim().toLowerCase()}!`)
      setFreeEmail('')
      setFreeNotes('')
      await loadData()
      setTimeout(() => setFreeFeedback(''), 4000)
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao conceder acesso livre.')
    } finally {
      setSavingFreeAccess(false)
    }
  }

  async function handleQuickGrantEmail(email, notes = 'Cortesia PetSanny') {
    setSavingFreeAccess(true)
    setErrorMsg('')
    try {
      await grantFreeAccessAdmin(email, notes)
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao conceder acesso livre.')
    } finally {
      setSavingFreeAccess(false)
    }
  }

  async function handleRevokeFreeAccess(item) {
    setSavingFreeAccess(true)
    setErrorMsg('')
    try {
      await revokeFreeAccessAdmin({
        email: item.email,
        userId: item.userId || null,
      })
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Erro ao revogar acesso livre.')
    } finally {
      setSavingFreeAccess(false)
    }
  }

  function openWhatsappModal(sub) {
    setWhatsappModalSub(sub)
    setWhatsappInput(sub.tutorWhatsapp || '')
    setWhatsappMessage(buildReminderMessage(sub))
    setCopiedMsg(false)
  }

  async function handleSaveWhatsappAndOpen(openLink = true) {
    if (!whatsappModalSub) return
    try {
      if (financeReady && whatsappInput.trim() !== (whatsappModalSub.tutorWhatsapp || '')) {
        await updateTutorWhatsappAdmin(whatsappModalSub.userId, whatsappInput)
        setSubscriptions((prev) =>
          prev.map((s) =>
            s.userId === whatsappModalSub.userId
              ? { ...s, tutorWhatsapp: whatsappInput.trim() }
              : s
          )
        )
      }
      if (openLink) {
        const phone = sanitizePhoneBR(whatsappInput)
        const encodedText = encodeURIComponent(whatsappMessage)
        const url = phone
          ? `https://wa.me/${phone}?text=${encodedText}`
          : `https://wa.me/?text=${encodedText}`
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Não foi possível salvar o WhatsApp do tutor.')
    }
  }

  async function handleCopyReminder() {
    try {
      await navigator.clipboard.writeText(whatsappMessage)
      setCopiedMsg(true)
      setTimeout(() => setCopiedMsg(false), 2500)
    } catch {
      // Ignora se clipboard não estiver disponível
    }
  }

  // Métricas principais
  const activeSubs = subscriptions.filter((s) => s.planStatus === 'Ativo')
  const pendingSubs = subscriptions.filter((s) => s.planStatus === 'Pendente')
  const canceledSubs = subscriptions.filter((s) => s.planStatus === 'Cancelado')
  const alertSubs = subscriptions.filter(isDueSoonOrOverdue)
  const mrr = activeSubs.reduce(
    (sum, sub) => sum + getMonthlyRecurringAmount(sub.planName, sub.planPrice),
    0
  )

  const totalSubsCount = subscriptions.length
  const statusBreakdown = [
    { label: 'Ativo', count: activeSubs.length, total: mrr },
    {
      label: 'Pendente',
      count: pendingSubs.length,
      total: pendingSubs.reduce(
        (sum, sub) => sum + getMonthlyRecurringAmount(sub.planName, sub.planPrice),
        0
      ),
    },
    {
      label: 'Cancelado',
      count: canceledSubs.length,
      total: canceledSubs.reduce(
        (sum, sub) => sum + getMonthlyRecurringAmount(sub.planName, sub.planPrice),
        0
      ),
    },
  ]
    .filter((item) => item.count > 0)
    .map((item) => ({
      ...item,
      percent: totalSubsCount > 0 ? Math.round((item.count / totalSubsCount) * 100) : 0,
      barColor: STATUS_BAR_COLORS[item.label],
    }))

  // Métricas de pagamentos
  const currentMonth = getCurrentMonthKey()
  const monthPaymentsTotal = payments
    .filter((p) => p.paidAt.startsWith(currentMonth))
    .reduce((sum, p) => sum + p.amount, 0)
  const allPaymentsTotal = payments.reduce((sum, p) => sum + p.amount, 0)

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const matchesStatus =
      statusFilter === 'Todas'
        ? true
        : statusFilter === 'Alertas'
          ? isDueSoonOrOverdue(sub)
          : sub.planStatus === statusFilter

    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      sub.petName.toLowerCase().includes(q) ||
      sub.tutorEmail.toLowerCase().includes(q) ||
      sub.planName.toLowerCase().includes(q) ||
      sub.breed.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="min-h-screen bg-gradient-to-b from-sanny-moss-100/80 via-sanny-moss-50 to-sanny-peach-100/40 dark:from-sanny-moss-950 dark:via-sanny-moss-950 dark:to-sanny-moss-900 flex justify-center transition-colors duration-200">
      <div className="w-full max-w-2xl min-h-screen bg-sanny-moss-50/70 dark:bg-sanny-moss-950/90 sm:shadow-xl sm:border-x sm:border-sanny-moss-200/80 dark:sm:border-sanny-moss-800 flex flex-col">
        {/* Header Admin */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-sanny-moss-900/95 backdrop-blur-md border-b border-sanny-moss-200/80 dark:border-sanny-moss-800 px-4 py-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={logoPetSanny}
                alt="Logo PetSanny"
                className="w-10 h-10 rounded-xl object-cover shadow-xs ring-1 ring-sanny-moss-300/70 dark:ring-sanny-moss-700 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-brand font-extrabold text-lg text-sanny-moss-950 dark:text-sanny-cream leading-none">
                    PetSanny
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-sanny-peach-400 text-sanny-moss-950">
                    Admin
                  </span>
                </div>
                <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300 truncate mt-0.5">
                  {userEmail}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onSwitchToTutorView}
                title="Abrir visão Tutor"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-cream hover:bg-sanny-moss-200 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
              >
                <PawPrint className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Visão Tutor</span>
              </button>

              <button
                type="button"
                onClick={loadData}
                title="Atualizar assinaturas"
                className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-moss-200 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
                aria-label="Atualizar assinaturas"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setShowAdminTutorial(true)}
                title="Como usar o Painel Admin"
                className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
                aria-label="Abrir tutorial do Painel Admin"
              >
                <HelpCircle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onSignOut}
                title="Sair"
                className="p-2 rounded-xl text-sanny-moss-600 dark:text-sanny-moss-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800 transition-colors cursor-pointer"
                aria-label="Sair"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4 pb-10">
          {!financeReady && !loading && (
            <div className="rounded-2xl p-3.5 bg-sanny-peach-100/90 dark:bg-sanny-moss-900 border border-sanny-peach-400/60 dark:border-sanny-moss-700 flex items-start gap-2.5 text-xs">
              <Database className="w-4 h-4 text-sanny-peach-600 dark:text-sanny-peach-400 shrink-0 mt-0.5" />
              <div className="text-sanny-moss-950 dark:text-sanny-cream">
                <p className="font-bold">Atualização SQL pendente para Histórico de Faturas</p>
                <p className="text-[11px] text-sanny-moss-700 dark:text-sanny-moss-300 mt-0.5">
                  Execute <code className="font-mono">supabase/migration_finance_admin.sql</code> no SQL Editor do Supabase para salvar faturas e WhatsApp dos tutores.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl p-3.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1">{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="p-0.5"
                aria-label="Fechar erro"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* KPIs Principais */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2 sm:col-span-1 rounded-3xl p-4 bg-gradient-to-br from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream shadow-sm">
              <div className="flex items-center justify-between text-sanny-peach-200">
                <span className="text-[11px] font-semibold">MRR Ativo</span>
                <TrendingUp className="w-4 h-4" />
              </div>
              <p className="font-brand text-xl font-extrabold mt-1">
                {formatCurrencyBRL(mrr)}
              </p>
              <p className="text-[10px] text-sanny-cream/80 mt-0.5">
                Receita mensal recorrente
              </p>
            </div>

            <div className="rounded-3xl p-4 bg-white dark:bg-sanny-moss-900 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
              <div className="flex items-center justify-between text-sanny-moss-600 dark:text-sanny-peach-400">
                <span className="text-[11px] font-semibold">Assinaturas</span>
                <ShieldCheck className="w-4 h-4" />
              </div>
              <p className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-1">
                {activeSubs.length}
                <span className="text-xs font-semibold text-sanny-moss-500 dark:text-sanny-moss-300">
                  /{subscriptions.length}
                </span>
              </p>
              <p className="text-[10px] text-sanny-moss-600 dark:text-sanny-moss-300 mt-0.5">
                {pendingSubs.length} pendente(s)
              </p>
            </div>

            <div className="rounded-3xl p-4 bg-white dark:bg-sanny-moss-900 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
              <div className="flex items-center justify-between text-sanny-moss-600 dark:text-sanny-peach-400">
                <span className="text-[11px] font-semibold">Tutores</span>
                <Users className="w-4 h-4" />
              </div>
              <p className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-1">
                {totalTutors}
              </p>
              <p className="text-[10px] text-sanny-moss-600 dark:text-sanny-moss-300 mt-0.5">
                Contas cadastradas
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveSection('subscriptions')
                setStatusFilter('Alertas')
              }}
              className="text-left col-span-2 sm:col-span-1 rounded-3xl p-4 bg-white dark:bg-sanny-moss-900 border border-sanny-moss-200/80 dark:border-sanny-moss-800 hover:border-sanny-peach-400 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-sanny-peach-600 dark:text-sanny-peach-400">
                <span className="text-[11px] font-semibold">Alertas</span>
                <CalendarClock className="w-4 h-4" />
              </div>
              <p className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-1">
                {alertSubs.length}
              </p>
              <p className="text-[10px] text-sanny-moss-600 dark:text-sanny-moss-300 mt-0.5">
                Vencendo / Pendentes
              </p>
            </button>
          </section>

          {/* Resumo dos planos e distribuição por status */}
          <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                >
                  <div>
                    <p className="text-xs font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                      {plan.name}
                    </p>
                    <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                      Cobrança {plan.periodLabel}
                    </p>
                  </div>
                  <span className="font-brand text-sm font-extrabold text-sanny-moss-800 dark:text-sanny-peach-400">
                    {formatCurrencyBRL(plan.price)}{plan.billingSuffix}
                  </span>
                </div>
              ))}
            </div>

            {statusBreakdown.length > 0 ? (
              <div className="space-y-3">
                <div className="h-3 w-full rounded-full bg-sanny-moss-100 dark:bg-sanny-moss-950 overflow-hidden flex gap-0.5">
                  {statusBreakdown.map((item) => (
                    <div
                      key={item.label}
                      className={`${item.barColor} h-full transition-all duration-300`}
                      style={{ width: `${Math.max(item.percent, 5)}%` }}
                      title={`${item.label}: ${item.count} pet(s) (${item.percent}%)`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {statusBreakdown.map((item) => (
                    <div
                      key={item.label}
                      className="p-2.5 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.barColor}`} />
                        <span className="text-xs font-bold text-sanny-moss-900 dark:text-sanny-cream">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between mt-1">
                        <span className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                          {formatCurrencyBRL(item.total)}
                        </span>
                        <span className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-moss-300">
                          {item.count} pet(s) • {item.percent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 text-center py-2">
                Nenhuma assinatura cadastrada ainda.
              </p>
            )}
          </section>

          {/* Navegação entre Assinaturas, Acesso Livre e Histórico de Pagamentos */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white dark:bg-sanny-moss-900 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
            <button
              type="button"
              onClick={() => setActiveSection('subscriptions')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeSection === 'subscriptions'
                  ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                  : 'text-sanny-moss-700 dark:text-sanny-moss-300 hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Assinaturas ({subscriptions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('free_access')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeSection === 'free_access'
                  ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                  : 'text-sanny-moss-700 dark:text-sanny-moss-300 hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800'
              }`}
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Acesso Livre ({freeAccessList.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('payments')}
              className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeSection === 'payments'
                  ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                  : 'text-sanny-moss-700 dark:text-sanny-moss-300 hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800'
              }`}
            >
              <Receipt className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Pagamentos ({payments.length})</span>
            </button>
          </div>

          {activeSection === 'subscriptions' ? (
            <>
              {/* Barra de Busca e Filtros */}
              <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-sanny-moss-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por pet, e-mail do tutor ou plano..."
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-sanny-moss-50/50 dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'Todas', label: 'Todas' },
                    { id: 'Alertas', label: `Alertas (${alertSubs.length})` },
                    ...STATUS_OPTIONS.map((s) => ({ id: s, label: s })),
                  ].map((tab) => {
                    const active = statusFilter === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-sanny-moss-600 text-sanny-cream'
                            : 'bg-sanny-moss-50 dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-moss-200 hover:bg-sanny-moss-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Lista de Assinaturas */}
              <section className="space-y-3">
                {loading ? (
                  <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-10 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
                    <Loader2 className="w-6 h-6 animate-spin text-sanny-moss-600 dark:text-sanny-peach-400 mx-auto" />
                    <p className="text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mt-2">
                      Carregando assinaturas...
                    </p>
                  </div>
                ) : filteredSubscriptions.length === 0 ? (
                  <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-8 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
                    <p className="text-sm font-bold text-sanny-moss-900 dark:text-sanny-cream">
                      Nenhuma assinatura encontrada
                    </p>
                    <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300 mt-1">
                      Ajuste os filtros ou aguarde tutores cadastrarem seus pets.
                    </p>
                  </div>
                ) : (
                  filteredSubscriptions.map((sub) => {
                    const isSaving = savingId === sub.id
                    const daysLeft = getDaysDiffFromToday(sub.nextRenewal)
                    const showWarning = isDueSoonOrOverdue(sub)
                    const isFree = sub.tutorFreeAccess || sub.planPrice === 0 || sub.planName === FREE_ACCESS_PLAN.name

                    return (
                      <article
                        key={sub.id}
                        className={`bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border shadow-xs space-y-3 ${
                          showWarning
                            ? 'border-sanny-peach-500/80 dark:border-sanny-peach-400/70'
                            : 'border-sanny-moss-200/80 dark:border-sanny-moss-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <PetAvatar
                              species={sub.species}
                              theme={sub.accentTheme}
                              avatarUrl={sub.avatarUrl}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream truncate">
                                  {sub.petName}
                                </h3>
                                <span className="text-[11px] text-sanny-moss-500 dark:text-sanny-moss-300 shrink-0">
                                  {sub.species} • {sub.breed}
                                </span>
                              </div>
                              <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300 truncate mt-0.5">
                                Tutor: <span className="font-semibold">{sub.tutorEmail}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <div className="flex items-center gap-1.5">
                              {isFree && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sanny-peach-400 text-sanny-moss-950">
                                  <Gift className="w-3 h-3" />
                                  Cortesia
                                </span>
                              )}
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                                  sub.planStatus
                                )}`}
                              >
                                {sub.planStatus}
                              </span>
                            </div>
                            {showWarning && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sanny-peach-600 dark:text-sanny-peach-400">
                                <AlertTriangle className="w-3 h-3" />
                                {daysLeft < 0
                                  ? `Vencida há ${Math.abs(daysLeft)}d`
                                  : sub.planStatus === 'Pendente'
                                    ? 'Pagamento pendente'
                                    : `Vence em ${daysLeft}d`}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Controles de Plano, Status, Renovação e Ações */}
                        <div className="pt-2.5 border-t border-sanny-moss-100 dark:border-sanny-moss-800 space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-sanny-moss-500 dark:text-sanny-moss-300 mb-1">
                                Plano
                              </label>
                              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-sanny-moss-50/70 dark:bg-sanny-moss-950">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sanny-moss-950 dark:text-sanny-cream truncate">
                                  {isFree ? (
                                    <Gift className="w-3.5 h-3.5 text-sanny-peach-500 shrink-0" />
                                  ) : (
                                    <Crown className="w-3.5 h-3.5 text-sanny-peach-500 shrink-0" />
                                  )}
                                  <span className="truncate">
                                    {isFree
                                      ? 'Acesso Livre (R$ 0,00)'
                                      : `${sub.planName} (${formatCurrencyBRL(sub.planPrice)})`}
                                  </span>
                                </span>
                                {!isFree && (
                                  <select
                                    aria-label={`Alterar plano de ${sub.petName}`}
                                    disabled={isSaving}
                                    value={SUBSCRIPTION_PLANS.some((plan) => plan.name === sub.planName)
                                      ? sub.planName
                                      : '__legacy__'}
                                    onChange={(event) => {
                                      const selectedPlan = SUBSCRIPTION_PLANS.find(
                                        (plan) => plan.name === event.target.value
                                      )
                                      if (selectedPlan) {
                                        handleUpdateSub(sub.id, {
                                          planName: selectedPlan.name,
                                          nextRenewal: addDaysISO(selectedPlan.periodDays),
                                        })
                                      }
                                    }}
                                    className="max-w-36 px-2 py-1 rounded-lg border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-[10px] font-bold text-sanny-moss-900 dark:text-sanny-cream"
                                  >
                                    {!SUBSCRIPTION_PLANS.some((plan) => plan.name === sub.planName) && (
                                      <option value="__legacy__" disabled>
                                        {sub.planName} • {formatCurrencyBRL(sub.planPrice)} (atual)
                                      </option>
                                    )}
                                    {SUBSCRIPTION_PLANS.map((plan) => (
                                      <option key={plan.name} value={plan.name}>
                                        {plan.name} • {formatCurrencyBRL(plan.price)}{plan.billingSuffix}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-sanny-moss-500 dark:text-sanny-moss-300 mb-1">
                                Status
                              </label>
                              <select
                                disabled={isSaving}
                                value={sub.planStatus}
                                onChange={(e) =>
                                  handleUpdateSub(sub.id, { planStatus: e.target.value })
                                }
                                className="w-full px-2.5 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-sanny-moss-50/70 dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-xs font-semibold"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-sanny-moss-500 dark:text-sanny-moss-300 mb-1">
                                Renovação
                              </span>
                              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-sanny-moss-50/70 dark:bg-sanny-moss-950">
                                <span className="text-xs font-bold text-sanny-moss-950 dark:text-sanny-cream">
                                  {isFree ? 'Vitalício' : formatDateBR(sub.nextRenewal)}
                                </span>
                                <span className="text-[11px] font-medium text-sanny-moss-600 dark:text-sanny-moss-300">
                                  {isFree
                                    ? 'Livre'
                                    : daysLeft < 0
                                      ? `-${Math.abs(daysLeft)}d`
                                      : daysLeft === 0
                                        ? 'Hoje'
                                        : `${daysLeft}d`}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {freeAccessReady && (
                              <button
                                type="button"
                                disabled={savingFreeAccess}
                                onClick={() =>
                                  isFree
                                    ? handleRevokeFreeAccess({
                                        email: sub.tutorEmail,
                                        userId: sub.userId,
                                      })
                                    : handleQuickGrantEmail(sub.tutorEmail)
                                }
                                className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                                  isFree
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 hover:bg-rose-100'
                                    : 'bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-cream hover:bg-sanny-moss-200'
                                }`}
                              >
                                <Gift className="w-3.5 h-3.5" />
                                <span>{isFree ? 'Remover Cortesia' : 'Dar Cortesia'}</span>
                              </button>
                            )}

                            {!isFree && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openWhatsappModal(sub)}
                                  title="Enviar lembrete / cobrança via WhatsApp"
                                  className="px-3 py-2 rounded-xl bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 hover:bg-sanny-peach-200 dark:hover:bg-sanny-peach-500/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Cobrar</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isSaving}
                                  onClick={() => openRenewModal(sub)}
                                  title={`Renovar plano ${getPlanPeriodLabel(sub.planName)} e registrar pagamento`}
                                  className="px-3.5 py-2 rounded-xl bg-sanny-moss-600 hover:bg-sanny-moss-700 text-sanny-cream text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Renovar {getPlanPeriodLabel(sub.planName)}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })
                )}
              </section>
            </>
          ) : activeSection === 'free_access' ? (
            /* Aba de Concessão de Acesso Livre (Cortesia) */
            <section className="space-y-3">
              {!freeAccessReady && !loading && (
                <div className="rounded-2xl p-3.5 bg-sanny-peach-100/90 dark:bg-sanny-moss-900 border border-sanny-peach-400/60 dark:border-sanny-moss-700 flex items-start gap-2.5 text-xs">
                  <Database className="w-4 h-4 text-sanny-peach-600 dark:text-sanny-peach-400 shrink-0 mt-0.5" />
                  <div className="text-sanny-moss-950 dark:text-sanny-cream">
                    <p className="font-bold">Execute o SQL de Acesso Livre no Supabase</p>
                    <p className="text-[11px] text-sanny-moss-700 dark:text-sanny-moss-300 mt-0.5">
                      Rode <code className="font-mono">supabase/migration_free_access.sql</code> no SQL Editor para liberar acessos gratuitos por e-mail.
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-2xl bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 flex items-center justify-center shrink-0">
                    <Gift className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                      Conceder Acesso Livre (Cortesia)
                    </h2>
                    <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                      Libere o uso gratuito para tutores já cadastrados ou pré-autorize novos e-mails.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleGrantFreeAccess} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                        E-mail do convidado / tutor *
                      </label>
                      <input
                        type="email"
                        required
                        list="tutors-email-list"
                        value={freeEmail}
                        onChange={(e) => setFreeEmail(e.target.value)}
                        placeholder="nome@exemplo.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                      />
                      <datalist id="tutors-email-list">
                        {tutors.map((t) => (
                          <option key={t.id} value={t.email} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                        Motivo / Observação
                      </label>
                      <input
                        type="text"
                        value={freeNotes}
                        onChange={(e) => setFreeNotes(e.target.value)}
                        placeholder="Ex: Família, Parceiro, Clínica..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingFreeAccess || !freeAccessReady}
                    className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold shadow-xs hover:opacity-95 disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>
                      {savingFreeAccess ? 'Concedendo...' : 'Conceder Acesso Livre'}
                    </span>
                  </button>
                </form>

                {freeFeedback && (
                  <p className="text-xs font-semibold text-sanny-moss-800 dark:text-sanny-peach-200 bg-sanny-moss-100 dark:bg-sanny-moss-800 px-3 py-2 rounded-xl">
                    {freeFeedback}
                  </p>
                )}
              </div>

              {/* Lista de Acessos Livres Ativos / Pré-autorizados */}
              <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
                <h3 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                  Pessoas com Acesso Livre ({freeAccessList.length})
                </h3>

                {freeAccessList.length === 0 ? (
                  <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 text-center py-4">
                    Nenhum acesso livre concedido ainda. Informe um e-mail acima para liberar.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {freeAccessList.map((item) => (
                      <div
                        key={item.email}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-sanny-moss-950 dark:text-sanny-cream truncate">
                              {item.email}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                                item.registered
                                  ? 'bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-moss-100'
                                  : 'bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400'
                              }`}
                            >
                              {item.registered
                                ? `Conta ativa • ${item.petsCount} pet(s)`
                                : 'Aguardando cadastro'}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300 mt-0.5">
                              {item.notes}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={savingFreeAccess}
                          onClick={() => handleRevokeFreeAccess(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-60"
                        >
                          Revogar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Atalho rápido para liberar tutores já cadastrados */}
              {tutors.filter((t) => !t.freeAccess).length > 0 && (
                <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-2.5">
                  <h3 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                    Tutores Cadastrados (liberação rápida)
                  </h3>
                  <div className="space-y-2">
                    {tutors
                      .filter((t) => !t.freeAccess)
                      .map((tutor) => (
                        <div
                          key={tutor.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-sanny-moss-50/70 dark:bg-sanny-moss-950/50 border border-sanny-moss-100 dark:border-sanny-moss-800"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-sanny-moss-950 dark:text-sanny-cream truncate">
                              {tutor.email}
                            </p>
                            <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                              {tutor.petsCount} pet(s) • {tutor.role === 'admin' ? 'Admin' : 'Tutor'}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={savingFreeAccess || !freeAccessReady}
                            onClick={() => handleQuickGrantEmail(tutor.email)}
                            className="px-3 py-1.5 rounded-xl bg-sanny-moss-600 hover:bg-sanny-moss-700 text-sanny-cream text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-60"
                          >
                            Conceder
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            /* Aba de Histórico de Pagamentos / Faturas */
            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
                  <span className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-moss-300">
                    Recebido no mês
                  </span>
                  <p className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-1">
                    {formatCurrencyBRL(monthPaymentsTotal)}
                  </p>
                </div>

                <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
                  <span className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-moss-300">
                    Total acumulado
                  </span>
                  <p className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-1">
                    {formatCurrencyBRL(allPaymentsTotal)}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                      Histórico de Faturas
                    </h2>
                    <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                      Pagamentos registrados nas renovações ou lançados manualmente
                    </p>
                  </div>
                  {financeReady && subscriptions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowNewPaymentForm((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sanny-moss-600 text-sanny-cream text-xs font-bold hover:bg-sanny-moss-700 cursor-pointer"
                    >
                      {showNewPaymentForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{showNewPaymentForm ? 'Fechar' : 'Lançar Fatura'}</span>
                    </button>
                  )}
                </div>

                {showNewPaymentForm && (
                  <form
                    onSubmit={handleAddManualPayment}
                    className="p-3.5 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/70 border border-sanny-moss-200 dark:border-sanny-moss-800 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                          Pet / Assinatura *
                        </label>
                        <select
                          value={manualPetId}
                          onChange={(e) => {
                            const nextId = e.target.value
                            setManualPetId(nextId)
                            const found = subscriptions.find((s) => s.id === nextId)
                            if (found) setManualAmount(String(found.planPrice))
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                        >
                          {subscriptions.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.petName} — {s.tutorEmail}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                          Valor (R$) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={manualAmount}
                          onChange={(e) => setManualAmount(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                          Método
                        </label>
                        <select
                          value={manualMethod}
                          onChange={(e) => setManualMethod(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                        >
                          {PAYMENT_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                          Data do pagamento
                        </label>
                        <input
                          type="date"
                          required
                          value={manualDate}
                          onChange={(e) => setManualDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      value={manualNotes}
                      onChange={(e) => setManualNotes(e.target.value)}
                      placeholder="Observação (ex: Pix referente a Dezembro)"
                      className="w-full px-3 py-2 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-900 text-sanny-moss-950 dark:text-sanny-cream text-xs"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-sanny-moss-600 text-sanny-cream text-xs font-bold hover:bg-sanny-moss-700 cursor-pointer"
                    >
                      Confirmar Pagamento
                    </button>
                  </form>
                )}

                {payments.length === 0 ? (
                  <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 text-center py-6">
                    Nenhum pagamento registrado ainda. Ao renovar uma assinatura, a fatura é salva aqui automaticamente.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                              {pay.petName}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-moss-100">
                              {pay.method}
                            </span>
                            <span className="text-[11px] text-sanny-moss-500 dark:text-sanny-moss-300">
                              {formatDateBR(pay.paidAt)}
                            </span>
                          </div>
                          <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300 truncate mt-0.5">
                            {pay.planName} • {pay.tutorEmail}
                            {pay.notes ? ` • ${pay.notes}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-brand text-sm font-extrabold text-sanny-moss-900 dark:text-sanny-peach-400">
                            {formatCurrencyBRL(pay.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeletePayment(pay.id)}
                            className="p-1.5 rounded-xl text-sanny-moss-300 dark:text-sanny-moss-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            aria-label="Excluir pagamento"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Modal de Renovação + Registro de Fatura */}
      {renewModalSub && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-sanny-moss-200 dark:border-sanny-moss-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-sanny-moss-600 dark:text-sanny-peach-400" />
                <h3 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                  Renovar plano {getPlanPeriodLabel(renewModalSub.planName)} ({renewModalSub.petName})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRenewModalSub(null)}
                className="p-2 rounded-xl text-sanny-moss-500 hover:bg-sanny-moss-100 dark:text-sanny-moss-300 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar modal de renovação"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRenew} className="space-y-3">
              <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300">
                Plano <strong>{renewModalSub.planName}</strong> • Tutor:{' '}
                {renewModalSub.tutorEmail}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Valor pago (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={renewAmount}
                    onChange={(e) => setRenewAmount(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Método
                  </label>
                  <select
                    value={renewMethod}
                    onChange={(e) => setRenewMethod(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Data do pagamento
                  </label>
                  <input
                    type="date"
                    required
                    value={renewDate}
                    onChange={(e) => setRenewDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Observação
                  </label>
                  <input
                    type="text"
                    value={renewNotes}
                    onChange={(e) => setRenewNotes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingRenew}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submittingRenew
                  ? 'Registrando...'
                  : financeReady
                    ? 'Confirmar Renovação + Salvar Fatura'
                    : `Confirmar renovação ${getPlanPeriodLabel(renewModalSub.planName)}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Lembrete / Cobrança via WhatsApp */}
      {whatsappModalSub && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-sanny-moss-200 dark:border-sanny-moss-700 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-sanny-peach-600 dark:text-sanny-peach-400" />
                <h3 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                  Cobrança WhatsApp ({whatsappModalSub.petName})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModalSub(null)}
                className="p-2 rounded-xl text-sanny-moss-500 hover:bg-sanny-moss-100 dark:text-sanny-moss-300 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar modal WhatsApp"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                WhatsApp do tutor (DDD + Número)
              </label>
              <input
                type="tel"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                placeholder="Ex: 11999998888"
                className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Mensagem de renovação
              </label>
              <textarea
                rows={4}
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-xs leading-relaxed"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyReminder}
                className="px-3.5 py-2.5 rounded-2xl bg-sanny-moss-100 dark:bg-sanny-moss-800 text-sanny-moss-800 dark:text-sanny-cream text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedMsg ? 'Copiado!' : 'Copiar'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveWhatsappAndOpen(true)}
                className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Abrir no WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <TutorialModal
        isOpen={showAdminTutorial}
        onClose={() => setShowAdminTutorial(false)}
        variant="admin"
      />
    </div>
  )
}
