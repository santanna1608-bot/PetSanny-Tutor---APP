import { useState } from 'react'
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../data/mockData'
import {
  formatCurrencyBRL,
  formatDateBR,
  formatMonthYearBR,
  getCurrentMonthKey,
  shiftMonthKey,
  toLocalISODate,
} from '../utils/dateUtils'

const CATEGORY_MAP = Object.fromEntries(
  EXPENSE_CATEGORIES.map((cat) => [cat.id, cat])
)

function ExpenseRow({ expense, onDelete, isPlanned = false }) {
  const catInfo = CATEGORY_MAP[expense.category] || EXPENSE_CATEGORIES[0]

  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${catInfo.badgeClass}`}>
            {expense.category}
          </span>
          <span className="text-[11px] text-sanny-moss-500 dark:text-sanny-moss-300">
            {formatDateBR(expense.date)}
          </span>
          {isPlanned && (
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sanny-peach-100 text-sanny-peach-700 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-300">
              Prevista
            </span>
          )}
        </div>
        <p className="text-xs font-bold text-sanny-moss-950 dark:text-sanny-cream mt-1 truncate">
          {expense.description}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
          {formatCurrencyBRL(expense.amount)}
        </span>
        <button
          type="button"
          onClick={() => onDelete(expense.id)}
          className="p-1.5 rounded-xl text-sanny-moss-300 dark:text-sanny-moss-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
          aria-label={`Remover despesa ${expense.description}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export function FinanceTab({ pet, onAddExpense, onDeleteExpense }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey())
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(toLocalISODate())
  const [description, setDescription] = useState('')

  const today = toLocalISODate()
  const monthExpenses = [...pet.expenses]
    .filter((exp) => exp.date.startsWith(selectedMonth))
    .sort((a, b) => b.date.localeCompare(a.date))
  const realizedExpenses = monthExpenses.filter((expense) => expense.date <= today)
  const futureExpenses = monthExpenses.filter((expense) => expense.date > today)

  const totalMonth = realizedExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  const categoryTotals = EXPENSE_CATEGORIES.map((cat) => {
    const sum = realizedExpenses
      .filter((e) => e.category === cat.id)
      .reduce((acc, e) => acc + Number(e.amount || 0), 0)
    const percent = totalMonth > 0 ? Math.round((sum / totalMonth) * 100) : 0
    return { ...cat, total: sum, percent }
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)

  function handleSubmit(e) {
    e.preventDefault()
    const normalizedAmount = parseFloat(String(amount).replace(',', '.'))
    if (!normalizedAmount || normalizedAmount <= 0 || !date || date > toLocalISODate()) return

    onAddExpense({
      category,
      amount: normalizedAmount,
      date,
      description: description.trim() || category,
    })

    setSelectedMonth(date.slice(0, 7))
    setAmount('')
    setDescription('')
  }

  return (
    <div className="space-y-4">
      {/* Resumo Total do Mês + Gráfico Simples */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-2xl bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
            <div>
              <h1 className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream leading-tight">
                Gestão Financeira
              </h1>
              <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300">
                Despesas de {pet.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-sanny-moss-50 dark:bg-sanny-moss-950/70 rounded-2xl p-1 border border-sanny-moss-200/80 dark:border-sanny-moss-800">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              className="p-1.5 rounded-xl text-sanny-moss-600 dark:text-sanny-moss-300 hover:bg-white dark:hover:bg-sanny-moss-800 cursor-pointer"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-bold text-sanny-moss-900 dark:text-sanny-cream whitespace-nowrap">
              {formatMonthYearBR(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              className="p-1.5 rounded-xl text-sanny-moss-600 dark:text-sanny-moss-300 hover:bg-white dark:hover:bg-sanny-moss-800 cursor-pointer"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Destaque do total gasto */}
        <div className="rounded-2xl p-4 bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream shadow-sm">
          <p className="text-xs font-medium text-sanny-peach-200">
            Total gasto em {formatMonthYearBR(selectedMonth)}
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-brand text-3xl font-extrabold tracking-tight">
              {formatCurrencyBRL(totalMonth)}
            </span>
            <span className="text-xs font-semibold bg-sanny-cream/20 px-2.5 py-1 rounded-full">
              {monthExpenses.length}{' '}
              {monthExpenses.length === 1 ? 'despesa' : 'despesas'}
            </span>
          </div>
        </div>

        {/* Gráfico simples por categoria */}
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sanny-moss-800 dark:text-sanny-cream mb-2.5">
            <BarChart3 className="w-4 h-4 text-sanny-moss-600 dark:text-sanny-peach-400" />
            <span>Distribuição por categoria</span>
          </div>

          {categoryTotals.length > 0 ? (
            <div className="space-y-3">
              {/* Barra empilhada */}
              <div className="h-3 w-full rounded-full bg-sanny-moss-100 dark:bg-sanny-moss-950 overflow-hidden flex gap-0.5">
                {categoryTotals.map((cat) => (
                  <div
                    key={cat.id}
                    className={`${cat.barColor} h-full transition-all duration-300`}
                    style={{ width: `${Math.max(cat.percent, 4)}%` }}
                    title={`${cat.label}: ${formatCurrencyBRL(cat.total)} (${cat.percent}%)`}
                  />
                ))}
              </div>

              {/* Barras detalhadas */}
              <div className="space-y-2">
                {categoryTotals.map((cat) => (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-sanny-moss-800 dark:text-sanny-moss-200">
                        <span className={`w-2.5 h-2.5 rounded-full ${cat.dotColor}`} />
                        {cat.label}
                      </span>
                      <span className="font-bold text-sanny-moss-950 dark:text-sanny-cream">
                        {formatCurrencyBRL(cat.total)}{' '}
                        <span className="text-[11px] font-medium text-sanny-moss-500 dark:text-sanny-moss-300">
                          ({cat.percent}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-sanny-moss-100 dark:bg-sanny-moss-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${cat.barColor}`}
                        style={{ width: `${cat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 py-3 text-center bg-sanny-moss-50 dark:bg-sanny-moss-950/60 rounded-2xl">
              Sem despesas registradas neste mês para exibir no gráfico.
            </p>
          )}
        </div>
      </section>

      {/* Formulário para Adicionar Despesa */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream mb-3">
          Adicionar Nova Despesa
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Categoria *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Valor (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Data *
              </label>
              <input
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Descrição
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Ração, Consulta..."
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream font-bold text-sm shadow-xs hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Despesa</span>
          </button>
        </form>
      </section>

      {/* Lista de despesas já realizadas */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream mb-3">
          Despesas realizadas em {formatMonthYearBR(selectedMonth)}
        </h2>

        {realizedExpenses.length === 0 ? (
          <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 text-center py-4">
            Nenhuma despesa realizada neste mês.
          </p>
        ) : (
          <div className="space-y-2">
            {realizedExpenses.map((expense) => (
              <ExpenseRow key={expense.id} expense={expense} onDelete={onDeleteExpense} />
            ))}
          </div>
        )}
      </section>

      {futureExpenses.length > 0 && (
        <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-peach-300/70 dark:border-sanny-peach-500/30 shadow-xs transition-colors">
          <h2 className="font-brand text-sm font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
            Despesas futuras de {formatMonthYearBR(selectedMonth)}
          </h2>
          <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300 mt-1 mb-3">
            Não entram no total gasto até a data chegar.
          </p>
          <div className="space-y-2">
            {futureExpenses.map((expense) => (
              <ExpenseRow key={expense.id} expense={expense} onDelete={onDeleteExpense} isPlanned />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

