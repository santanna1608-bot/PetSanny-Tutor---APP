const PLAN_PERKS = [
  'Prontuário digital do pet',
  'Lembretes de vacinas e remédios',
  'Repositório de exames e receitas',
]

export const MONTHLY_PLAN = {
  name: 'Plano Mensal',
  price: 19.9,
  periodDays: 30,
  periodLabel: 'mensal',
  billingSuffix: '/mês',
  perks: PLAN_PERKS,
}

export const ANNUAL_PLAN = {
  name: 'Plano Anual',
  price: 197.0,
  periodDays: 365,
  periodLabel: 'anual',
  billingSuffix: '/ano',
  perks: PLAN_PERKS,
}

export const SUBSCRIPTION_PLANS = [MONTHLY_PLAN, ANNUAL_PLAN]
export const DEFAULT_PLAN = MONTHLY_PLAN

export function getSubscriptionPlan(planName) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.name === planName) || DEFAULT_PLAN
}

export function getPlanBillingSuffix(planName) {
  return getSubscriptionPlan(planName).billingSuffix
}

export function getPlanPeriodLabel(planName) {
  return getSubscriptionPlan(planName).periodLabel
}

export function getPlanDurationDays(planName) {
  return getSubscriptionPlan(planName).periodDays
}

export function getMonthlyRecurringAmount(planName, price) {
  return planName === ANNUAL_PLAN.name ? Number(price || 0) / 12 : Number(price || 0)
}
