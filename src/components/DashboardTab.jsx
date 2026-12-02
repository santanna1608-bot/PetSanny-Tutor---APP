import { useRef, useState } from 'react'
import {
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronRight,
  Crown,
  FileText,
  HeartPulse,
  Loader2,
  Pencil,
  ShieldCheck,
  Sparkles,
  Syringe,
  Trash2,
  Wallet,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { PetAvatar } from './PetAvatar'
import { getPlanBillingSuffix } from '../data/subscriptionPlans'
import {
  calculatePetAgeLabel,
  formatCurrencyBRL,
  formatDateBR,
  formatMonthYearBR,
  getCurrentMonthKey,
  getDaysDiffFromToday,
  normalizeWeightLabel,
  toLocalISODate,
} from '../utils/dateUtils'

function getCountdownMeta(daysDiff) {
  if (daysDiff < 0) {
    const overdue = Math.abs(daysDiff)
    return {
      badge: 'Atrasado',
      headline: `${overdue} ${overdue === 1 ? 'dia' : 'dias'} de atraso`,
      toneClass: 'from-sanny-peach-600 to-amber-700',
      pillClass: 'bg-sanny-cream/20 text-sanny-cream',
      progressPercent: 100,
    }
  }
  if (daysDiff === 0) {
    return {
      badge: 'Aplicação Hoje',
      headline: 'É hoje!',
      toneClass: 'from-sanny-moss-600 via-sanny-moss-700 to-sanny-peach-600',
      pillClass: 'bg-sanny-peach-400/25 text-sanny-cream',
      progressPercent: 95,
    }
  }
  if (daysDiff === 1) {
    return {
      badge: 'Amanhã',
      headline: 'Falta 1 dia',
      toneClass: 'from-sanny-moss-600 to-sanny-moss-700',
      pillClass: 'bg-sanny-cream/20 text-sanny-cream',
      progressPercent: 90,
    }
  }
  const progress = Math.max(
    12,
    Math.min(92, Math.round(((30 - Math.min(daysDiff, 30)) / 30) * 100))
  )
  return {
    badge: 'Próxima dose',
    headline: `Faltam ${daysDiff} dias`,
    toneClass: 'from-sanny-moss-600 via-sanny-moss-700 to-sanny-moss-800',
    pillClass: 'bg-sanny-cream/20 text-sanny-cream',
    progressPercent: progress,
  }
}

export function DashboardTab({
  pet,
  onNavigate,
  onToggleHealthStatus,
  onUploadPetAvatar,
  onRemovePetAvatar,
  onUpdatePetDetails,
}) {
  const [showPlanDetails, setShowPlanDetails] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editWeight, setEditWeight] = useState('')
  const [editBirthDate, setEditBirthDate] = useState('')
  const [editAgeText, setEditAgeText] = useState('')
  const [editAgeMode, setEditAgeMode] = useState('birthdate')
  const [savingDetails, setSavingDetails] = useState(false)
  const avatarInputRef = useRef(null)

  function openEditModal() {
    setEditWeight(pet.weight || '')
    setEditBirthDate(pet.birthDate || '')
    setEditAgeText(pet.age || '')
    setEditAgeMode(pet.birthDate ? 'birthdate' : 'manual')
    setShowEditModal(true)
  }

  async function handleSaveDetails(e) {
    e.preventDefault()
    if (!onUpdatePetDetails) return
    setSavingDetails(true)
    const computedAge =
      editAgeMode === 'birthdate' && editBirthDate
        ? calculatePetAgeLabel(editBirthDate)
        : editAgeText.trim() || pet.age

    try {
      const saved = await onUpdatePetDetails({
        weight: normalizeWeightLabel(editWeight),
        birthDate: editAgeMode === 'birthdate' && editBirthDate ? editBirthDate : null,
        age: computedAge,
      })
      if (saved !== false) setShowEditModal(false)
    } finally {
      setSavingDetails(false)
    }
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file || !onUploadPetAvatar) return
    setUploadingAvatar(true)
    try {
      await onUploadPetAvatar(file)
    } finally {
      setUploadingAvatar(false)
      e.target.value = ''
    }
  }

  const pendingItems = [...pet.healthRecords]
    .filter((item) => item.status === 'Pendente')
    .sort((a, b) => a.date.localeCompare(b.date))

  const nextCare = pendingItems[0] || null
  const completedCount = pet.healthRecords.filter((i) => i.status === 'Concluído').length

  const currentMonth = getCurrentMonthKey()
  const today = toLocalISODate()
  const monthExpenses = pet.expenses.filter(
    (e) => e.date.startsWith(currentMonth) && e.date <= today
  )
  const totalMonthSpent = monthExpenses.reduce((acc, item) => acc + Number(item.amount || 0), 0)

  const countdown = nextCare ? getCountdownMeta(getDaysDiffFromToday(nextCare.date)) : null

  return (
    <div className="space-y-4">
      {/* Cartão do Pet + Assinatura */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 shadow-xs border border-sanny-moss-200/80 dark:border-sanny-moss-800 transition-colors">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={!onUploadPetAvatar || uploadingAvatar}
              title={pet.avatarUrl ? 'Trocar foto do pet' : 'Enviar foto do pet'}
              className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-sanny-peach-400 cursor-pointer disabled:cursor-default"
            >
              <PetAvatar
                species={pet.species}
                theme={pet.accentTheme}
                avatarUrl={pet.avatarUrl}
                size="lg"
              />
            </button>
            {onUploadPetAvatar && (
              <>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  title={pet.avatarUrl ? 'Trocar foto do pet' : 'Enviar foto do pet'}
                  aria-label={pet.avatarUrl ? 'Trocar foto do pet' : 'Enviar foto do pet'}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-sanny-peach-400 text-sanny-moss-950 shadow-sm border-2 border-white dark:border-sanny-moss-900 flex items-center justify-center hover:bg-sanny-peach-500 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-brand text-xl font-extrabold text-sanny-moss-950 dark:text-sanny-cream truncate">
                {pet.name}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sanny-moss-100 text-sanny-moss-700 border border-sanny-moss-200 dark:bg-sanny-moss-800 dark:text-sanny-peach-400 dark:border-sanny-moss-700 shrink-0">
                <ShieldCheck className="w-3 h-3" />
                {pet.subscription.status}
              </span>
            </div>

            <p className="text-xs font-medium text-sanny-moss-700/80 dark:text-sanny-moss-300 mt-0.5 truncate">
              {pet.species} • {pet.breed}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <button
                type="button"
                onClick={openEditModal}
                title={
                  pet.birthDate
                    ? `Nascimento: ${formatDateBR(pet.birthDate)} (toque para editar)`
                    : 'Toque para informar data de nascimento'
                }
                className="px-2.5 py-1 rounded-xl bg-sanny-peach-100 text-sanny-moss-900 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-200 text-[11px] font-semibold inline-flex items-center gap-1 hover:ring-1 hover:ring-sanny-peach-400 transition-all cursor-pointer"
              >
                <span>{pet.age}</span>
                <Pencil className="w-2.5 h-2.5 opacity-70" />
              </button>
              <button
                type="button"
                onClick={openEditModal}
                title="Editar peso do pet"
                className="px-2.5 py-1 rounded-xl bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-moss-100 text-[11px] font-semibold inline-flex items-center gap-1 hover:ring-1 hover:ring-sanny-moss-400 transition-all cursor-pointer"
              >
                <span>{pet.weight}</span>
                <Pencil className="w-2.5 h-2.5 opacity-70" />
              </button>
              <span className="px-2.5 py-1 rounded-xl bg-sanny-moss-50 text-sanny-moss-800 dark:bg-sanny-moss-950/70 dark:text-sanny-cream border border-sanny-moss-200/70 dark:border-sanny-moss-800 text-[11px] font-semibold inline-flex items-center gap-1">
                <Crown className="w-3 h-3 text-sanny-peach-500 dark:text-sanny-peach-400" />
                {pet.subscription.plan}
              </span>
            </div>

            {onUploadPetAvatar && (
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sanny-moss-600 hover:bg-sanny-moss-700 text-sanny-cream text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-3 h-3" />
                  <span>
                    {uploadingAvatar
                      ? 'Enviando foto...'
                      : pet.avatarUrl
                        ? 'Trocar foto'
                        : 'Enviar foto do pet'}
                  </span>
                </button>
                {pet.avatarUrl && onRemovePetAvatar && (
                  <button
                    type="button"
                    onClick={onRemovePetAvatar}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remover</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Detalhes retráteis da assinatura */}
        <div className="mt-3 pt-3 border-t border-sanny-moss-100 dark:border-sanny-moss-800">
          <button
            type="button"
            onClick={() => setShowPlanDetails((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-semibold text-sanny-moss-700 dark:text-sanny-peach-400 hover:text-sanny-moss-900 dark:hover:text-sanny-peach-200 cursor-pointer"
          >
            <span>
              {pet.subscription.price === 0 || pet.subscription.plan === 'Acesso Livre'
                ? 'Assinatura: Acesso Livre • Cortesia ativa'
                : `Assinatura: ${formatCurrencyBRL(pet.subscription.price)}${getPlanBillingSuffix(pet.subscription.plan)} • Renova em ${formatDateBR(pet.subscription.nextRenewal)}`}
            </span>
            {showPlanDetails ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
          </button>

          {showPlanDetails && (
            <div className="mt-2.5 p-3 rounded-2xl bg-sanny-moss-50 dark:bg-sanny-moss-950/70 border border-sanny-moss-200/70 dark:border-sanny-moss-800 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sanny-moss-800 dark:text-sanny-peach-400">
                Benefícios incluídos no plano
              </p>
              <ul className="space-y-1">
                {pet.subscription.perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-center gap-2 text-xs text-sanny-moss-800 dark:text-sanny-cream/90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-sanny-moss-600 dark:text-sanny-peach-400 shrink-0" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Contagem Regressiva para Próxima Vacina / Medicamento */}
      <section aria-label="Contagem regressiva de saúde">
        {nextCare && countdown ? (
          <div
            className={`rounded-3xl p-5 text-sanny-cream bg-gradient-to-br ${countdown.toneClass} shadow-md shadow-sanny-moss-800/20 relative overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${countdown.pillClass}`}
                >
                  <CalendarClock className="w-3.5 h-3.5 text-sanny-peach-400" />
                  {countdown.badge} • {nextCare.type}
                </span>
                <h2 className="font-brand text-2xl sm:text-3xl font-extrabold mt-2.5 leading-tight text-sanny-cream">
                  {countdown.headline}
                </h2>
                <p className="text-sm font-semibold text-sanny-cream mt-1">
                  {nextCare.title}
                </p>
                <p className="text-xs text-sanny-cream/80 mt-0.5">
                  Data prevista: {formatDateBR(nextCare.date)}
                  {nextCare.notes ? ` • ${nextCare.notes}` : ''}
                </p>
              </div>

              <div className="w-11 h-11 rounded-2xl bg-sanny-cream/15 flex items-center justify-center shrink-0">
                <Syringe className="w-5 h-5 text-sanny-peach-400" />
              </div>
            </div>

            {/* Barra de proximidade com destaque pêssego da logo */}
            <div className="mt-4">
              <div className="h-2 w-full rounded-full bg-black/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sanny-peach-400 transition-all duration-300"
                  style={{ width: `${countdown.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleHealthStatus(nextCare.id)}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-sanny-cream text-sanny-moss-800 font-bold text-xs hover:bg-sanny-peach-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Marcar como Concluído</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('health')}
                className="py-2.5 px-3.5 rounded-2xl bg-sanny-cream/15 text-sanny-cream font-semibold text-xs hover:bg-sanny-cream/25 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Ver lista</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl p-5 bg-sanny-moss-100/80 dark:bg-sanny-moss-900 border border-sanny-moss-200 dark:border-sanny-moss-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sanny-moss-600 text-sanny-cream flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-sanny-peach-400" />
              </div>
              <div className="flex-1">
                <h2 className="font-brand text-base font-extrabold text-sanny-moss-900 dark:text-sanny-cream">
                  Vacinas e medicamentos em dia!
                </h2>
                <p className="text-xs text-sanny-moss-700 dark:text-sanny-moss-300 mt-0.5">
                  Nenhuma pendência programada para {pet.name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('health')}
                className="px-3 py-2 rounded-xl bg-white dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-peach-400 border border-sanny-moss-200 dark:border-sanny-moss-700 text-xs font-bold hover:bg-sanny-moss-50 cursor-pointer"
              >
                Agendar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Cards de Resumo Rápido */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('finance')}
          className="text-left bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs hover:border-sanny-peach-400 dark:hover:border-sanny-peach-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="w-9 h-9 rounded-2xl bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
            <ChevronRight className="w-4 h-4 text-sanny-moss-300 dark:text-sanny-moss-700" />
          </div>
          <p className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-moss-300">
            Gasto em {formatMonthYearBR(currentMonth).split(' ')[0]}
          </p>
          <p className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-0.5">
            {formatCurrencyBRL(totalMonthSpent)}
          </p>
          <p className="text-[11px] text-sanny-peach-600 dark:text-sanny-peach-400 font-semibold mt-1">
            {monthExpenses.length}{' '}
            {monthExpenses.length === 1 ? 'lançamento' : 'lançamentos'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('health')}
          className="text-left bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs hover:border-sanny-moss-500 dark:hover:border-sanny-moss-500 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="w-9 h-9 rounded-2xl bg-sanny-moss-100 text-sanny-moss-700 dark:bg-sanny-moss-800 dark:text-sanny-moss-200 flex items-center justify-center">
              <HeartPulse className="w-4 h-4" />
            </span>
            <ChevronRight className="w-4 h-4 text-sanny-moss-300 dark:text-sanny-moss-700" />
          </div>
          <p className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-moss-300">
            Central de Saúde
          </p>
          <p className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream mt-0.5">
            {pendingItems.length}{' '}
            {pendingItems.length === 1 ? 'pendente' : 'pendentes'}
          </p>
          <p className="text-[11px] text-sanny-moss-700 dark:text-sanny-moss-300 font-semibold mt-1">
            {completedCount} {completedCount === 1 ? 'concluído' : 'concluídos'}
          </p>
        </button>
      </section>

      {/* Atalho para Repositório de Documentos */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-sanny-moss-100 text-sanny-moss-700 dark:bg-sanny-moss-800 dark:text-sanny-peach-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                Documentos Recentes
              </h3>
              <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                Exames, receitas e carteirinhas de {pet.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('documents')}
            className="text-xs font-bold text-sanny-moss-700 dark:text-sanny-peach-400 hover:text-sanny-moss-900 dark:hover:text-sanny-peach-200 flex items-center gap-0.5 cursor-pointer"
          >
            <span>Abrir</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {pet.documents.length > 0 ? (
          <div className="space-y-2">
            {[...pet.documents]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 2)
              .map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-sanny-moss-900 dark:text-sanny-cream truncate">
                      {doc.name}
                    </p>
                    <p className="text-[10px] text-sanny-moss-600 dark:text-sanny-moss-300">
                      {doc.category} • {formatDateBR(doc.date)}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-white dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-moss-200 border border-sanny-moss-200 dark:border-sanny-moss-700 shrink-0">
                    {doc.size}
                  </span>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 text-center py-2">
            Nenhum documento anexado ainda.
          </p>
        )}
      </section>

      {/* Modal para editar Peso e Data de Nascimento do Pet */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-sanny-moss-200 dark:border-sanny-moss-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                Atualizar Peso e Idade ({pet.name})
              </h2>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-2 rounded-xl text-sanny-moss-500 hover:bg-sanny-moss-100 dark:text-sanny-moss-300 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar edição"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDetails} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                  Peso atual (kg) *
                </label>
                <input
                  type="text"
                  required
                  value={editWeight}
                  onChange={(e) => setEditWeight(e.target.value)}
                  placeholder="Ex: 8,5 kg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200">
                    {editAgeMode === 'birthdate'
                      ? 'Data de Nascimento'
                      : 'Idade aproximada'}
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditAgeMode((m) => (m === 'birthdate' ? 'manual' : 'birthdate'))
                    }
                    className="text-[11px] font-bold text-sanny-moss-600 dark:text-sanny-peach-400 hover:underline cursor-pointer"
                  >
                    {editAgeMode === 'birthdate'
                      ? 'Digitar idade'
                      : 'Usar calendário'}
                  </button>
                </div>

                {editAgeMode === 'birthdate' ? (
                  <>
                    <input
                      type="date"
                      max={toLocalISODate()}
                      value={editBirthDate}
                      onChange={(e) => setEditBirthDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                    />
                    {editBirthDate && (
                      <p className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-peach-400 mt-1">
                        Idade calculada: {calculatePetAgeLabel(editBirthDate)}
                      </p>
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    value={editAgeText}
                    onChange={(e) => setEditAgeText(e.target.value)}
                    placeholder="Ex: 3 anos"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={savingDetails}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {savingDetails ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
