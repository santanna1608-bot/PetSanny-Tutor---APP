import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Pill,
  Plus,
  ShieldAlert,
  Syringe,
  Trash2,
  X,
} from 'lucide-react'
import { HEALTH_TYPES } from '../data/mockData'
import { formatDateBR, getDaysDiffFromToday, toLocalISODate } from '../utils/dateUtils'

function getTypeIcon(type) {
  if (type === 'Vacina') return Syringe
  if (type === 'Vermífugo') return ShieldAlert
  return Pill
}

function getDueLabel(dateStr, status) {
  if (status === 'Concluído') return 'Aplicado'
  const diff = getDaysDiffFromToday(dateStr)
  if (diff < 0) return `Atrasado ${Math.abs(diff)}d`
  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Amanhã'
  return `Em ${diff} dias`
}

export function HealthTab({
  pet,
  onAddHealthRecord,
  onToggleHealthStatus,
  onDeleteHealthRecord,
}) {
  const [filter, setFilter] = useState('Todos')
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState('Vacina')
  const [date, setDate] = useState(toLocalISODate())
  const [status, setStatus] = useState('Pendente')
  const [notes, setNotes] = useState('')

  const pendingCount = pet.healthRecords.filter((r) => r.status === 'Pendente').length
  const doneCount = pet.healthRecords.filter((r) => r.status === 'Concluído').length

  const filteredRecords = [...pet.healthRecords]
    .filter((item) => (filter === 'Todos' ? true : item.status === filter))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'Pendente' ? -1 : 1
      return a.status === 'Pendente'
        ? a.date.localeCompare(b.date)
        : b.date.localeCompare(a.date)
    })

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !date) return
    onAddHealthRecord({
      title: title.trim(),
      type,
      date,
      status,
      notes: notes.trim(),
    })
    setTitle('')
    setNotes('')
    setStatus('Pendente')
    setDate(toLocalISODate())
    setShowForm(false)
  }

  return (
    <div className="space-y-4">
      {/* Cabeçalho da Central de Saúde */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
              Central de Saúde
            </h1>
            <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300">
              Vacinas e medicamentos de{' '}
              <span className="font-semibold text-sanny-moss-800 dark:text-sanny-peach-400">
                {pet.name}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showForm ? 'Fechar' : 'Novo Registro'}</span>
          </button>
        </div>

        {/* Filtros de status */}
        <div className="grid grid-cols-3 gap-2 mt-3.5">
          {[
            { id: 'Todos', label: `Todos (${pet.healthRecords.length})` },
            { id: 'Pendente', label: `Pendentes (${pendingCount})` },
            { id: 'Concluído', label: `Concluídos (${doneCount})` },
          ].map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-sanny-moss-600 text-sanny-cream shadow-xs'
                    : 'bg-sanny-moss-50 dark:bg-sanny-moss-800/70 text-sanny-moss-700 dark:text-sanny-moss-200 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Formulário para novo item de saúde */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-300 dark:border-sanny-moss-700 shadow-sm space-y-3"
        >
          <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
            Cadastrar Vacina ou Medicamento
          </h2>

          <div>
            <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
              Nome da vacina ou medicamento *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Vacina V10, Bravecto, Vermífugo..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Tipo
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              >
                {HEALTH_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Data de aplicação *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              >
                <option value="Pendente">Pendente</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Observação
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Dose, clínica..."
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-sanny-moss-600 text-sanny-cream font-bold text-sm hover:bg-sanny-moss-700 transition-colors cursor-pointer"
          >
            Salvar na Central de Saúde
          </button>
        </form>
      )}

      {/* Lista de vacinas e medicamentos */}
      <section className="space-y-2.5">
        {filteredRecords.length === 0 ? (
          <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-8 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
            <p className="text-sm font-semibold text-sanny-moss-700 dark:text-sanny-cream">
              Nenhum registro encontrado nesta categoria.
            </p>
            <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 mt-1">
              Toque em &ldquo;Novo Registro&rdquo; para adicionar vacinas ou medicamentos.
            </p>
          </div>
        ) : (
          filteredRecords.map((item) => {
            const Icon = getTypeIcon(item.type)
            const isDone = item.status === 'Concluído'
            const dueLabel = getDueLabel(item.date, item.status)
            const isOverdue = !isDone && getDaysDiffFromToday(item.date) < 0

            return (
              <article
                key={item.id}
                className={`bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border transition-all shadow-xs ${
                  isDone
                    ? 'border-sanny-moss-200/70 dark:border-sanny-moss-800 opacity-90'
                    : isOverdue
                      ? 'border-sanny-peach-500 bg-sanny-peach-100/40 dark:bg-sanny-peach-600/10'
                      : 'border-sanny-moss-200 dark:border-sanny-moss-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleHealthStatus(item.id)}
                    title={isDone ? 'Marcar como Pendente' : 'Marcar como Concluído'}
                    className={`mt-0.5 w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-sanny-moss-100 text-sanny-moss-700 border border-sanny-moss-200 dark:bg-sanny-moss-800 dark:text-sanny-moss-200 dark:border-sanny-moss-700'
                        : 'bg-sanny-peach-100 text-sanny-peach-600 border border-sanny-peach-200 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 dark:border-sanny-peach-500/30 hover:opacity-90'
                    }`}
                    aria-label={`Alternar status de ${item.title}`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-brand text-sm font-extrabold leading-snug ${
                          isDone
                            ? 'text-sanny-moss-600 dark:text-sanny-moss-300 line-through decoration-sanny-moss-300 dark:decoration-sanny-moss-600'
                            : 'text-sanny-moss-950 dark:text-sanny-cream'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onDeleteHealthRecord(item.id)}
                        className="p-1.5 rounded-xl text-sanny-moss-300 dark:text-sanny-moss-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shrink-0 cursor-pointer"
                        aria-label={`Excluir ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-sanny-moss-50 dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-moss-200 text-[11px] font-semibold">
                        {item.type}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                          isDone
                            ? 'bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-800 dark:text-sanny-moss-200'
                            : isOverdue
                              ? 'bg-sanny-peach-200 text-sanny-moss-950 dark:bg-sanny-peach-600/30 dark:text-sanny-peach-200'
                              : 'bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {item.status} • {dueLabel}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-sanny-moss-100 dark:border-sanny-moss-800 text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                      <span>Data: {formatDateBR(item.date)}</span>
                      <button
                        type="button"
                        onClick={() => onToggleHealthStatus(item.id)}
                        className="font-bold text-sanny-moss-700 dark:text-sanny-peach-400 hover:underline cursor-pointer"
                      >
                        {isDone ? 'Reabrir pendência' : 'Concluir dose'}
                      </button>
                    </div>

                    {item.notes && (
                      <p className="text-[11px] text-sanny-moss-500 dark:text-sanny-moss-300/80 mt-1">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            )
          })
        )}
      </section>
    </div>
  )
}
