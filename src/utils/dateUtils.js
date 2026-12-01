/**
 * Utilitários de data, moeda e formatação para o PetSanny Tutor.
 * Trabalha com datas locais YYYY-MM-DD para evitar deslocamentos de fuso horário.
 */

export function toLocalISODate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDaysISO(days, baseDate = new Date()) {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate())
  copy.setDate(copy.getDate() + days)
  return toLocalISODate(copy)
}

export function getCurrentMonthKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function shiftMonthKey(monthKey, deltaMonths) {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1 + deltaMonths, 1)
  return getCurrentMonthKey(d)
}

export function parseLocalDate(isoDate) {
  if (!isoDate) return null
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getDaysDiffFromToday(isoDate) {
  const target = parseLocalDate(isoDate)
  if (!target) return 0
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffMs = target.getTime() - today.getTime()
  return Math.round(diffMs / (1000 * 60 * 60 * 24))
}

export function formatDateBR(isoDate) {
  const date = parseLocalDate(isoDate)
  if (!date) return '--/--/----'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function formatDateLongBR(isoDate) {
  const date = parseLocalDate(isoDate)
  if (!date) return ''
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatMonthYearBR(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  const date = new Date(y, m - 1, 1)
  const label = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatCurrencyBRL(amount) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(amount) || 0)
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '120 KB'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

export function calculatePetAgeLabel(birthDateISO) {
  const birth = parseLocalDate(birthDateISO)
  if (!birth) return ''

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (birth > today) return 'Recém-nascido'

  let years = today.getFullYear() - birth.getFullYear()
  let months = today.getMonth() - birth.getMonth()
  const days = today.getDate() - birth.getDate()

  if (days < 0) {
    months -= 1
  }
  if (months < 0) {
    years -= 1
    months += 12
  }

  if (years <= 0) {
    if (months <= 0) {
      const diffDays = Math.max(0, Math.round((today - birth) / (1000 * 60 * 60 * 24)))
      if (diffDays <= 1) return 'Recém-nascido'
      return `${diffDays} dias`
    }
    return `${months} ${months === 1 ? 'mês' : 'meses'}`
  }

  const yearPart = `${years} ${years === 1 ? 'ano' : 'anos'}`
  if (months === 0) return yearPart
  return `${yearPart} e ${months} ${months === 1 ? 'mês' : 'meses'}`
}

export function normalizeWeightLabel(rawWeight) {
  const trimmed = String(rawWeight || '').trim()
  if (!trimmed) return '5,0 kg'
  if (/[a-zA-Z]/.test(trimmed)) return trimmed
  return `${trimmed} kg`
}
