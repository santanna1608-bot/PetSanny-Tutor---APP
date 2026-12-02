import { addDaysISO, getCurrentMonthKey, shiftMonthKey } from '../utils/dateUtils'
import { MONTHLY_PLAN } from './subscriptionPlans'

export const EXPENSE_CATEGORIES = [
  {
    id: 'Alimentação',
    label: 'Alimentação',
    badgeClass:
      'bg-sanny-moss-100 text-sanny-moss-800 border-sanny-moss-200 dark:bg-sanny-moss-800/70 dark:text-sanny-cream dark:border-sanny-moss-700',
    barColor: 'bg-sanny-moss-600 dark:bg-sanny-moss-500',
    dotColor: 'bg-sanny-moss-600 dark:bg-sanny-moss-500',
  },
  {
    id: 'Saúde & Vet',
    label: 'Saúde & Vet',
    badgeClass:
      'bg-sanny-peach-100 text-sanny-peach-600 border-sanny-peach-200 dark:bg-sanny-peach-600/20 dark:text-sanny-peach-400 dark:border-sanny-peach-600/40',
    barColor: 'bg-sanny-peach-500 dark:bg-sanny-peach-400',
    dotColor: 'bg-sanny-peach-500 dark:bg-sanny-peach-400',
  },
  {
    id: 'Medicamentos',
    label: 'Medicamentos',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    barColor: 'bg-amber-500 dark:bg-amber-400',
    dotColor: 'bg-amber-500 dark:bg-amber-400',
  },
  {
    id: 'Higiene & Banho',
    label: 'Higiene & Banho',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    barColor: 'bg-emerald-600 dark:bg-emerald-400',
    dotColor: 'bg-emerald-600 dark:bg-emerald-400',
  },
  {
    id: 'Assinatura',
    label: 'Assinatura',
    badgeClass:
      'bg-sanny-moss-50 text-sanny-moss-700 border-sanny-moss-200 dark:bg-sanny-moss-700/60 dark:text-sanny-moss-100 dark:border-sanny-moss-600',
    barColor: 'bg-sanny-moss-500 dark:bg-sanny-moss-300',
    dotColor: 'bg-sanny-moss-500 dark:bg-sanny-moss-300',
  },
  {
    id: 'Acessórios',
    label: 'Acessórios',
    badgeClass:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
    barColor: 'bg-sanny-peach-400 dark:bg-sanny-peach-500',
    dotColor: 'bg-sanny-peach-400 dark:bg-sanny-peach-500',
  },
]

export const HEALTH_TYPES = ['Vacina', 'Medicamento', 'Vermífugo']

export const DOCUMENT_TYPES = ['Exame', 'Receita', 'Carteira de Vacina', 'Outro']

export function createInitialPetsData() {
  const currentMonth = getCurrentMonthKey()
  const prevMonth = shiftMonthKey(currentMonth, -1)

  return [
    {
      id: 'pet-thor',
      name: 'Thor',
      species: 'Cão',
      breed: 'Golden Retriever',
      age: '3 anos',
      weight: '29,4 kg',
      accentTheme: 'moss',
      subscription: {
        plan: MONTHLY_PLAN.name,
        status: 'Ativo',
        price: MONTHLY_PLAN.price,
        nextRenewal: addDaysISO(18),
        perks: [
          'Prontuário digital do pet',
          'Lembretes de vacinas e remédios',
          'Repositório de exames e receitas',
        ],
      },
      healthRecords: [
        {
          id: 'h-thor-1',
          title: 'Vacina Polivalente V10 (Reforço)',
          type: 'Vacina',
          date: addDaysISO(4),
          status: 'Pendente',
          notes: 'Aplicação anual na clínica parceira',
        },
        {
          id: 'h-thor-2',
          title: 'Simparic Antipulgas e Carrapatos',
          type: 'Medicamento',
          date: addDaysISO(16),
          status: 'Pendente',
          notes: 'Comprimido mastigável 20-40 kg',
        },
        {
          id: 'h-thor-3',
          title: 'Vermífugo Drontal Plus',
          type: 'Vermífugo',
          date: addDaysISO(-22),
          status: 'Concluído',
          notes: 'Dose única trimestral concluída',
        },
        {
          id: 'h-thor-4',
          title: 'Vacina Antirrábica',
          type: 'Vacina',
          date: addDaysISO(-65),
          status: 'Concluído',
          notes: 'Certificado salvo no repositório',
        },
      ],
      expenses: [
        {
          id: 'e-thor-1',
          category: 'Assinatura',
          description: 'Mensalidade Plano Mensal',
          amount: MONTHLY_PLAN.price,
          date: `${currentMonth}-01`,
        },
        {
          id: 'e-thor-2',
          category: 'Alimentação',
          description: 'Ração Premier Golden 15kg',
          amount: 249.0,
          date: `${currentMonth}-03`,
        },
        {
          id: 'e-thor-3',
          category: 'Higiene & Banho',
          description: 'Banho + Hidratação Pelagem',
          amount: 110.0,
          date: `${currentMonth}-08`,
        },
        {
          id: 'e-thor-4',
          category: 'Medicamentos',
          description: 'Suplemento Articular Condroitina',
          amount: 94.5,
          date: `${prevMonth}-19`,
        },
      ],
      documents: [
        {
          id: 'd-thor-1',
          name: 'Hemograma_Completo_Thor.pdf',
          category: 'Exame',
          date: addDaysISO(-10),
          size: '420 KB',
          mimeType: 'application/pdf',
        },
        {
          id: 'd-thor-2',
          name: 'Receita_Condroprotetor_Vet.pdf',
          category: 'Receita',
          date: addDaysISO(-10),
          size: '185 KB',
          mimeType: 'application/pdf',
        },
        {
          id: 'd-thor-3',
          name: 'Carteirinha_Antirrabica_2026.jpg',
          category: 'Carteira de Vacina',
          date: addDaysISO(-65),
          size: '1,2 MB',
          mimeType: 'image/jpeg',
        },
      ],
    },
    {
      id: 'pet-luna',
      name: 'Luna',
      species: 'Gato',
      breed: 'Siamês Mix',
      age: '2 anos',
      weight: '4,1 kg',
      accentTheme: 'peach',
      subscription: {
        plan: MONTHLY_PLAN.name,
        status: 'Ativo',
        price: MONTHLY_PLAN.price,
        nextRenewal: addDaysISO(9),
        perks: [
          'Prontuário digital do pet',
          'Lembretes de vacinas e remédios',
          'Repositório de exames e receitas',
        ],
      },
      healthRecords: [
        {
          id: 'h-luna-1',
          title: 'Vermífugo Milbemax Gatos',
          type: 'Vermífugo',
          date: addDaysISO(11),
          status: 'Pendente',
          notes: '1 comprimido para gatos acima de 2 kg',
        },
        {
          id: 'h-luna-2',
          title: 'Vacina Quádrupla Felina (V4)',
          type: 'Vacina',
          date: addDaysISO(-35),
          status: 'Concluído',
          notes: 'Reforço anual sem intercorrências',
        },
      ],
      expenses: [
        {
          id: 'e-luna-1',
          category: 'Assinatura',
          description: 'Mensalidade Plano Mensal',
          amount: MONTHLY_PLAN.price,
          date: `${currentMonth}-02`,
        },
        {
          id: 'e-luna-2',
          category: 'Alimentação',
          description: 'Ração Gatos Castrados + Sachês',
          amount: 138.4,
          date: `${currentMonth}-05`,
        },
        {
          id: 'e-luna-3',
          category: 'Acessórios',
          description: 'Areia Sílica + Arranhador',
          amount: 82.0,
          date: `${currentMonth}-07`,
        },
      ],
      documents: [
        {
          id: 'd-luna-1',
          name: 'Checkup_Renal_Luna.pdf',
          category: 'Exame',
          date: addDaysISO(-18),
          size: '512 KB',
          mimeType: 'application/pdf',
        },
        {
          id: 'd-luna-2',
          name: 'Atestado_V4_Felina.pdf',
          category: 'Carteira de Vacina',
          date: addDaysISO(-35),
          size: '230 KB',
          mimeType: 'application/pdf',
        },
      ],
    },
    {
      id: 'pet-pipoca',
      name: 'Pipoca',
      species: 'Cão',
      breed: 'Spitz Alemão',
      age: '5 anos',
      weight: '3,6 kg',
      accentTheme: 'sage',
      subscription: {
        plan: MONTHLY_PLAN.name,
        status: 'Ativo',
        price: MONTHLY_PLAN.price,
        nextRenewal: addDaysISO(24),
        perks: [
          'Prontuário digital do pet',
          'Lembretes de vacinas e remédios',
          'Repositório de exames e receitas',
        ],
      },
      healthRecords: [
        {
          id: 'h-pipoca-1',
          title: 'Colírio Lubrificante Oftálmico',
          type: 'Medicamento',
          date: addDaysISO(1),
          status: 'Pendente',
          notes: 'Retorno para reavaliação ocular',
        },
        {
          id: 'h-pipoca-2',
          title: 'Vacina Gripe Canina (Tosse dos Canis)',
          type: 'Vacina',
          date: addDaysISO(21),
          status: 'Pendente',
          notes: 'Dose intranasal anual',
        },
        {
          id: 'h-pipoca-3',
          title: 'Limpeza de Tártaro Preventiva',
          type: 'Medicamento',
          date: addDaysISO(-40),
          status: 'Concluído',
          notes: 'Procedimento odontológico ok',
        },
      ],
      expenses: [
        {
          id: 'e-pipoca-1',
          category: 'Assinatura',
          description: 'Mensalidade Plano Mensal',
          amount: MONTHLY_PLAN.price,
          date: `${currentMonth}-01`,
        },
        {
          id: 'e-pipoca-2',
          category: 'Saúde & Vet',
          description: 'Consulta Oftalmologia Veterinária',
          amount: 165.0,
          date: `${currentMonth}-04`,
        },
        {
          id: 'e-pipoca-3',
          category: 'Medicamentos',
          description: 'Colírio Hyabak Vet',
          amount: 64.9,
          date: `${currentMonth}-04`,
        },
      ],
      documents: [
        {
          id: 'd-pipoca-1',
          name: 'Receita_Oftalmo_Pipoca.png',
          category: 'Receita',
          date: addDaysISO(-6),
          size: '640 KB',
          mimeType: 'image/png',
        },
      ],
    },
  ]
}
