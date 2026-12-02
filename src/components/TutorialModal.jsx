import { useState } from 'react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Crown,
  FolderOpen,
  Gift,
  HeartPulse,
  HelpCircle,
  LayoutDashboard,
  MessageCircle,
  PawPrint,
  Receipt,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react'

const TUTOR_STEPS = [
  {
    id: 'pets',
    badge: 'Passo 1 de 6',
    title: 'Escolha ou cadastre seus pets',
    description:
      'Lá no topo da tela ficam os perfis dos seus animais. Toque no nome de um pet para ver tudo sobre ele, ou toque em "+ Novo Pet" para cadastrar outro bichinho.',
    tip: 'Você pode gerenciar vários cães e gatos na mesma conta.',
    icon: PawPrint,
    targetTab: 'dashboard',
    actionLabel: 'Ver início',
  },
  {
    id: 'dashboard',
    badge: 'Passo 2 de 6',
    title: 'Foto do pet e contagem regressiva',
    description:
      'Na aba Início você acompanha os dados do pet, o status da assinatura e um cartão grande mostrando quantos dias faltam para a próxima vacina ou remédio.',
    tip: 'Toque no botão "Enviar foto do pet" ou na câmera para colocar a foto real do seu animal.',
    icon: Camera,
    targetTab: 'dashboard',
    actionLabel: 'Ir para Início',
  },
  {
    id: 'health',
    badge: 'Passo 3 de 6',
    title: 'Central de Saúde (Vacinas e Remédios)',
    description:
      'Na aba Saúde ficam todas as vacinas, vermífugos e medicamentos. Toque em "Novo Registro" para agendar uma dose e em "Concluir dose" quando já tiver aplicado.',
    tip: 'Ao concluir uma dose, o Início atualiza automaticamente para o próximo compromisso.',
    icon: HeartPulse,
    targetTab: 'health',
    actionLabel: 'Abrir Saúde',
  },
  {
    id: 'finance',
    badge: 'Passo 4 de 6',
    title: 'Controle de Gastos do Mês',
    description:
      'Na aba Financeiro você anota o valor e a data do que gastou com ração, banho ou veterinário. O aplicativo soma o total do mês e monta um gráfico automático.',
    tip: 'Use as setinhas ao lado do mês para consultar gastos de meses anteriores.',
    icon: Wallet,
    targetTab: 'finance',
    actionLabel: 'Abrir Financeiro',
  },
  {
    id: 'documents',
    badge: 'Passo 5 de 6',
    title: 'Guarde Exames e Receitas',
    description:
      'Na aba Documentos você envia fotos ou PDFs de exames, receitas e carteirinha de vacinação. Tudo fica organizado por data para você achar rápido no veterinário.',
    tip: 'Toque no ícone de olho para abrir o arquivo ou ver os detalhes quando precisar.',
    icon: FolderOpen,
    targetTab: 'documents',
    actionLabel: 'Abrir Documentos',
  },
  {
    id: 'tips',
    badge: 'Passo 6 de 6',
    title: 'Tudo pronto para começar!',
    description:
      'Lá em cima você também pode alternar entre Modo Claro e Escuro (ícone de Sol/Lua). Sempre que tiver alguma dúvida, basta tocar no botão "?" no topo.',
    tip: 'Se você instalou o app no celular, ele abre em tela cheia direto da tela inicial.',
    icon: Sparkles,
    targetTab: 'dashboard',
    actionLabel: 'Começar a usar',
  },
]

const ADMIN_STEPS = [
  {
    id: 'overview',
    badge: 'Passo 1 de 4',
    title: 'Acompanhe os números no topo',
    description:
      'Os cartões superiores mostram o MRR Ativo (receita mensal das assinaturas pagas), quantos pets estão ativos, o total de tutores cadastrados e os alertas de vencimento.',
    tip: 'Toque no cartão "Alertas" para filtrar direto quem está pendente ou vencendo em até 7 dias.',
    icon: LayoutDashboard,
  },
  {
    id: 'manage',
    badge: 'Passo 2 de 4',
    title: 'Gerencie assinaturas e cobranças',
    description:
      'Na aba Assinaturas você muda o status (Ativo, Pendente ou Cancelado), envia mensagem pronta de cobrança no WhatsApp pelo botão "Cobrar" e renova pelo período do plano selecionado.',
    tip: 'Ao renovar um plano, o pagamento é registrado automaticamente na aba Pagamentos.',
    icon: MessageCircle,
  },
  {
    id: 'free',
    badge: 'Passo 3 de 4',
    title: 'Conceda Acesso Livre (Cortesia)',
    description:
      'Na aba Acesso Livre você pode liberar o uso gratuito (R$ 0,00) digitando o e-mail de qualquer pessoa, mesmo antes dela criar a conta, ou com 1 clique nos tutores já cadastrados.',
    tip: 'Você pode revogar a cortesia a qualquer momento.',
    icon: Gift,
  },
  {
    id: 'payments',
    badge: 'Passo 4 de 4',
    title: 'Histórico de Pagamentos e Visão Tutor',
    description:
      'Na aba Pagamentos acompanhe o total recebido no mês e lance faturas manuais. No topo, o botão "Visão Tutor" permite testar o app como um cliente.',
    tip: 'Toque no ícone "?" no cabeçalho sempre que quiser rever estas instruções.',
    icon: Receipt,
  },
]

export function TutorialModal({
  isOpen,
  onClose,
  variant = 'tutor',
  onNavigateTab = null,
}) {
  const [stepIndex, setStepIndex] = useState(0)

  if (!isOpen) return null

  const steps = variant === 'admin' ? ADMIN_STEPS : TUTOR_STEPS
  const current = steps[stepIndex] || steps[0]
  const Icon = current.icon || HelpCircle
  const isFirst = stepIndex === 0
  const isLast = stepIndex === steps.length - 1

  function handleClose() {
    setStepIndex(0)
    onClose()
  }

  function handleActionAndClose() {
    if (current.targetTab && onNavigateTab) {
      onNavigateTab(current.targetTab)
    }
    handleClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-sanny-moss-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-sanny-moss-200 dark:border-sanny-moss-700 space-y-4">
        {/* Topo */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sanny-peach-100 text-sanny-peach-600 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 text-[11px] font-extrabold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{current.badge}</span>
          </span>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold text-sanny-moss-500 hover:text-sanny-moss-800 dark:text-sanny-moss-300 dark:hover:text-sanny-cream hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800 cursor-pointer"
          >
            <span>Pular</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conteúdo ilustrativo do passo */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-sanny-moss-50 via-white to-sanny-peach-100/40 dark:from-sanny-moss-950 dark:via-sanny-moss-900 dark:to-sanny-moss-950 border border-sanny-moss-200/70 dark:border-sanny-moss-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream flex items-center justify-center shadow-sm">
            <Icon className="w-6 h-6 text-sanny-peach-400" />
          </div>

          <h2
            id="tutorial-title"
            className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream leading-snug"
          >
            {current.title}
          </h2>

          <p className="text-sm text-sanny-moss-800 dark:text-sanny-cream/90 leading-relaxed">
            {current.description}
          </p>

          {current.tip && (
            <div className="p-3 rounded-2xl bg-sanny-peach-100/70 dark:bg-sanny-moss-800/80 border border-sanny-peach-200/80 dark:border-sanny-moss-700 text-xs text-sanny-moss-900 dark:text-sanny-peach-200 leading-relaxed">
              <strong>Dica:</strong> {current.tip}
            </div>
          )}
        </div>

        {/* Indicadores de progresso clicáveis */}
        <div className="flex items-center justify-center gap-1.5">
          {steps.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Ir para o passo ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? 'w-6 bg-sanny-moss-600 dark:bg-sanny-peach-400'
                  : 'w-2 bg-sanny-moss-200 dark:bg-sanny-moss-700 hover:bg-sanny-moss-300'
              }`}
            />
          ))}
        </div>

        {/* Navegação entre passos */}
        <div className="flex items-center gap-2 pt-1">
          {!isFirst && (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="px-3.5 py-2.5 rounded-2xl bg-sanny-moss-100 dark:bg-sanny-moss-800 text-sanny-moss-800 dark:text-sanny-cream text-xs font-bold inline-flex items-center gap-1 hover:bg-sanny-moss-200 dark:hover:bg-sanny-moss-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>
          )}

          {current.targetTab && onNavigateTab && !isLast && (
            <button
              type="button"
              onClick={handleActionAndClose}
              className="px-3 py-2.5 rounded-2xl border border-sanny-moss-300 dark:border-sanny-moss-700 text-sanny-moss-800 dark:text-sanny-peach-400 text-xs font-bold hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800 cursor-pointer"
            >
              {current.actionLabel}
            </button>
          )}

          {!isLast ? (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold inline-flex items-center justify-center gap-1 shadow-xs hover:opacity-95 cursor-pointer"
            >
              <span>Próximo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleActionAndClose}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 cursor-pointer"
            >
              <Crown className="w-4 h-4 text-sanny-peach-400" />
              <span>{variant === 'admin' ? 'Entendi!' : current.actionLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
