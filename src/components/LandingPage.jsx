import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Heart,
  HeartPulse,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  WalletCards,
  X,
} from 'lucide-react'
import logoPetSanny from '../assets/logo-petsanny.png'

const problems = [
  {
    icon: CalendarDays,
    title: 'Esqueceu a data da vacina?',
    description: 'Compromissos de saúde se perdem no meio da rotina e das notificações.',
    tone: 'bg-sanny-moss-50 text-sanny-moss-800',
  },
  {
    icon: WalletCards,
    title: 'Perdeu o controle dos gastos?',
    description: 'Despesas com ração, consultas e banho ficam espalhadas em vários lugares.',
    tone: 'bg-sanny-peach-100 text-sanny-peach-600',
  },
  {
    icon: ClipboardList,
    title: 'Documentos perdidos na emergência?',
    description: 'Exames e informações importantes nem sempre estão à mão quando você precisa.',
    tone: 'bg-emerald-50 text-emerald-800',
  },
]

const features = [
  {
    icon: WalletCards,
    eyebrow: 'Organização financeira',
    title: 'Saiba para onde vai cada gasto.',
    description: 'Registre despesas com ração, veterinário, banho e outros cuidados em um só lugar.',
    tone: 'bg-sanny-peach-100 text-sanny-peach-600',
  },
  {
    icon: HeartPulse,
    eyebrow: 'Cuidado contínuo',
    title: 'O histórico de saúde sempre à mão.',
    description: 'Reúna vacinas, vermífugos, consultas e exames para acompanhar a rotina do seu pet.',
    tone: 'bg-sanny-moss-100 text-sanny-moss-800',
  },
  {
    icon: CalendarDays,
    eyebrow: 'Dados do pet',
    title: 'Mantenha o peso atual sempre registrado.',
    description: 'Atualize o peso no perfil do seu pet e deixe essa informação acessível na rotina de cuidado.',
    tone: 'bg-emerald-100 text-emerald-800',
  },
]

const questions = [
  {
    question: 'Como acesso o PetSanny Tutor?',
    answer: 'Crie sua conta pelo botão desta página. Depois, entre pelo celular ou computador para acessar seu espaço.',
  },
  {
    question: 'Posso cadastrar quantos pets?',
    answer: 'Sim. Você pode organizar mais de um perfil de pet na mesma conta e alternar entre eles no aplicativo.',
  },
  {
    question: 'É seguro?',
    answer: 'Seu acesso é individual e protegido por login. Use uma senha forte e não compartilhe os dados de acesso à sua conta.',
  },
]

function Brand({ compact = false }) {
  return (
    <a href="#inicio" className="inline-flex shrink-0 items-center gap-2.5" aria-label="PetSanny Tutor, início">
      <img src={logoPetSanny} alt="" className={compact ? 'h-9 w-9 rounded-xl object-cover' : 'h-11 w-11 rounded-2xl object-cover'} />
      <span className="text-lg font-extrabold tracking-tight text-sanny-moss-950">
        PetSanny <span className="font-semibold text-sanny-moss-700">Tutor</span>
      </span>
    </a>
  )
}

function AppPreview() {
  return (
    <div className="preview-float relative mx-auto w-full max-w-[390px]" aria-label="Prévia ilustrativa da organização no aplicativo">
      <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sanny-moss-200/70 via-sanny-moss-100/50 to-sanny-peach-100/70 blur-2xl" />
      <div className="landing-preview relative rounded-[2rem] border border-white/80 bg-white/95 p-4 shadow-[0_28px_80px_-32px_rgba(47,66,40,0.24)] sm:p-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sanny-moss-100 text-sanny-moss-800">
              <Heart className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">Visão do seu pet</p>
              <p className="text-[11px] text-slate-500">Tudo organizado em um só lugar</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Seu espaço</span>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-sanny-moss-800 to-sanny-moss-800 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-sanny-moss-100">Cuidado em dia</p>
              <p className="mt-1 text-lg font-extrabold">Saúde, rotina e carinho</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <HeartPulse className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">Saúde</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">Gastos</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">Documentos</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-sanny-moss-100 text-sanny-moss-800"><CalendarDays className="h-4 w-4" /></div>
            <p className="text-xs font-bold text-slate-800">Saúde organizada</p>
            <p className="mt-1 text-[10px] text-slate-500">Vacinas e histórico</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-sanny-peach-100 text-sanny-peach-600"><WalletCards className="h-4 w-4" /></div>
            <p className="text-xs font-bold text-slate-800">Gastos reunidos</p>
            <p className="mt-1 text-[10px] text-slate-500">Visão mais clara do mês</p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-100 p-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><ShieldCheck className="h-4.5 w-4.5" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800">Informações reunidas</p>
            <p className="text-[10px] text-slate-500">Acesse quando precisar</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </div>
      </div>
      <div className="absolute -left-5 top-12 hidden items-center gap-2 rounded-2xl border border-white bg-white px-3 py-2.5 text-xs font-bold text-sanny-moss-900 shadow-lg dark:border-sanny-moss-600 dark:bg-sanny-moss-800 dark:text-sanny-cream sm:flex">
        <Check className="h-4 w-4 text-emerald-600 dark:text-sanny-peach-400" /> Mais tranquilidade na rotina
      </div>
    </div>
  )
}

export function LandingPage({ onLogin, onSignUp, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const elements = document.querySelectorAll('.landing-page .scroll-reveal')
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        activeObserver.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  function goToAuth(action) {
    setMenuOpen(false)
    action()
  }

  return (
    <div className="landing-page min-h-screen overflow-x-clip bg-white text-slate-800 dark:bg-sanny-moss-950 dark:text-sanny-cream">
      <header className="sticky top-0 z-40 border-b border-sanny-moss-950/5 bg-white/90 backdrop-blur-xl dark:border-sanny-moss-800 dark:bg-sanny-moss-950/90">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:h-[76px] sm:px-6 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
            <a href="#como-ajuda" className="text-sm font-semibold text-slate-600 transition hover:text-sanny-moss-800">Como ajuda</a>
            <a href="#recursos" className="text-sm font-semibold text-slate-600 transition hover:text-sanny-moss-800">Recursos</a>
            <a href="#plano" className="text-sm font-semibold text-slate-600 transition hover:text-sanny-moss-800">Plano</a>
            <a href="#duvidas" className="text-sm font-semibold text-slate-600 transition hover:text-sanny-moss-800">Dúvidas</a>
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <button type="button" onClick={() => goToAuth(onLogin)} className="button-lift rounded-xl px-4 py-2.5 text-sm font-bold text-sanny-moss-900 transition hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800">Entrar</button>
            <button type="button" onClick={() => goToAuth(onSignUp)} className="button-lift rounded-xl bg-sanny-moss-800 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-sanny-moss-900 focus:outline-none focus:ring-4 focus:ring-sanny-moss-700/20">Começar agora</button>
          </div>
          <button type="button" onClick={onToggleTheme} className="button-lift mr-2 flex h-10 w-10 items-center justify-center rounded-xl border border-sanny-moss-200 text-sanny-moss-800 transition hover:bg-sanny-moss-50 dark:border-sanny-moss-700 dark:text-sanny-peach-400 dark:hover:bg-sanny-moss-900 sm:mr-0" aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'} title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}>
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button type="button" onClick={() => setMenuOpen((open) => !open)} className="button-lift flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-sanny-moss-950 dark:border-sanny-moss-700 dark:text-sanny-cream lg:hidden" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg dark:border-sanny-moss-800 dark:bg-sanny-moss-950 lg:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Navegação móvel">
              {[
                ['Como ajuda', '#como-ajuda'],
                ['Recursos', '#recursos'],
                ['Plano', '#plano'],
                ['Dúvidas', '#duvidas'],
              ].map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-sanny-moss-50 dark:hover:bg-sanny-moss-800">{label}</a>)}
              <button type="button" onClick={() => goToAuth(onLogin)} className="button-lift mt-2 rounded-xl border border-sanny-moss-800 px-4 py-3 text-sm font-bold text-sanny-moss-900">Entrar na minha conta</button>
              <button type="button" onClick={() => goToAuth(onSignUp)} className="button-lift rounded-xl bg-sanny-peach-600 px-4 py-3 text-sm font-extrabold text-white">Começar agora</button>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section id="inicio" className="relative isolate bg-gradient-to-b from-sanny-moss-50 via-sanny-moss-50/70 to-white dark:from-sanny-moss-950 dark:via-sanny-moss-950 dark:to-sanny-moss-900">
          <div className="pointer-events-none absolute -right-36 -top-28 -z-10 h-80 w-80 rounded-full bg-sanny-moss-200/40 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="hero-stagger max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sanny-moss-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-sanny-moss-900 shadow-sm dark:border-sanny-moss-600 dark:bg-sanny-moss-800 dark:text-sanny-cream">
                <Heart className="h-3.5 w-3.5 fill-sanny-peach-600 text-sanny-peach-600" />
                Mais organização para cuidar de quem você ama
              </div>
              <h1 className="font-brand text-[2.45rem] font-extrabold leading-[1.08] tracking-tight text-sanny-moss-950 sm:text-5xl lg:text-[3.65rem]">
                A saúde e os gastos do seu pet sob controle, <span className="text-sanny-moss-700">em um só lugar.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
                Substitua as anotações espalhadas por um ecossistema inteligente de gestão pet. Economize tempo e dinheiro cuidando de quem você ama.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
                <button type="button" onClick={() => goToAuth(onSignUp)} className="button-lift group inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-sanny-peach-600 px-6 py-4 text-base font-extrabold text-white shadow-[0_12px_28px_-12px_rgba(47,66,40,0.35)] transition hover:-translate-y-0.5 hover:bg-sanny-peach-500 focus:outline-none focus:ring-4 focus:ring-sanny-peach-500/30">
                  Quero Proteger meu Pet Agora <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </button>
                <a href="#recursos" className="discover-link button-lift inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-sanny-moss-200 bg-white/80 px-5 text-sm font-extrabold text-sanny-moss-900 shadow-sm transition hover:border-sanny-moss-300 hover:bg-white dark:border-sanny-moss-700 dark:bg-sanny-moss-900 dark:text-sanny-cream dark:hover:bg-sanny-moss-800">
                  Conhecer o app <span className="discover-arrow flex h-8 w-8 items-center justify-center rounded-full bg-sanny-moss-100 text-sanny-moss-800 dark:bg-sanny-moss-700 dark:text-sanny-peach-200"><ArrowDown className="h-4 w-4" /></span>
                </a>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> Seus pets em um só perfil</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> Acesso pelo celular</span>
              </div>
            </div>
            <AppPreview />
          </div>
        </section>

        <section id="como-ajuda" className="bg-white px-4 py-16 dark:bg-sanny-moss-950 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sanny-moss-700">Cuidar não precisa ser complicado</p>
              <h2 className="mt-3 font-brand text-3xl font-extrabold tracking-tight text-sanny-moss-950 sm:text-4xl">Você também passa por isso?</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">A rotina fica mais leve quando as informações importantes deixam de ficar espalhadas.</p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
              {problems.map(({ icon: Icon, title, description, tone }) => (
                <article key={title} className="card-lift scroll-reveal rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_40px_-30px_rgba(15,23,42,0.25)] dark:border-sanny-moss-800 dark:bg-sanny-moss-900 sm:p-6">
                  <div className={`icon-contrast flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-5 w-5" /></div>
                  <h3 className="mt-4 text-base font-extrabold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="recursos" className="bg-sanny-moss-950 px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sanny-moss-300">Um cuidado mais organizado</p>
              <h2 className="mt-3 font-brand text-3xl font-extrabold tracking-tight sm:text-4xl">Tudo que faz parte da rotina do seu pet, reunido.</h2>
              <p className="mt-4 text-sm leading-6 text-sanny-moss-100/80 sm:text-base">Um espaço prático para acompanhar as informações que ajudam você a cuidar melhor.</p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
              {features.map(({ icon: Icon, eyebrow, title, description, tone }) => (
                <article key={eyebrow} className="card-lift scroll-reveal rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm sm:p-6">
                  <div className={`icon-contrast flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-5 w-5" /></div>
                  <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-sanny-moss-200">{eyebrow}</p>
                  <h3 className="mt-2 text-lg font-extrabold leading-snug text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-sanny-moss-100/75">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="plano" className="bg-gradient-to-b from-white to-sanny-moss-50/70 px-4 py-16 dark:from-sanny-moss-950 dark:to-sanny-moss-900 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sanny-moss-700">Um plano para cuidar com mais tranquilidade</p>
              <h2 className="mt-3 font-brand text-3xl font-extrabold tracking-tight text-sanny-moss-950 sm:text-4xl">Organização que cabe na sua rotina.</h2>
            </div>
            <article className="card-lift scroll-reveal relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-[2rem] border border-sanny-moss-200 bg-white p-6 shadow-[0_28px_70px_-36px_rgba(47,66,40,0.24)] dark:border-sanny-moss-700 dark:bg-sanny-moss-900 sm:mt-10 sm:p-9">
              <div className="absolute right-0 top-0 rounded-bl-2xl bg-sanny-peach-600 px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-white">Oferta especial</div>
              <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-2 text-sanny-moss-800"><ShieldCheck className="h-5 w-5" /><span className="text-sm font-extrabold">Plano Tutor Premium</span></div>
                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-sanny-moss-950">Mais clareza para cuidar todos os dias.</h3>
                  <ul className="mt-5 space-y-3 text-sm text-slate-600">
                    {['Gestão financeira do pet', 'Histórico de saúde e documentos', 'Acompanhamento de peso'].map((item) => <li key={item} className="flex items-center gap-2.5"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Check className="h-3.5 w-3.5" /></span>{item}</li>)}
                  </ul>
                </div>
                <div className="rounded-3xl bg-sanny-moss-50 p-5 text-center dark:bg-sanny-moss-800 md:min-w-56">
                  <p className="text-xs font-semibold text-slate-500">De <span className="line-through">R$ 47,00/mês</span> por</p>
                  <p className="mt-1 text-4xl font-extrabold tracking-tight text-sanny-moss-950"><span className="text-lg">R$</span> 19,90</p>
                  <p className="text-sm font-bold text-sanny-moss-800">por mês</p>
                  <p className="mt-3 text-xs font-semibold text-slate-500">Menos que um lanche para ter paz de espírito</p>
                  <button type="button" onClick={() => goToAuth(onSignUp)} className="button-lift mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-sanny-peach-600 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-sanny-peach-500 focus:outline-none focus:ring-4 focus:ring-sanny-peach-500/30">
                    Quero esse plano <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] leading-5 text-slate-500">A assinatura e a cobrança são gerenciadas pelo tutor responsável.</p>
            </article>
          </div>
        </section>

        <section id="duvidas" className="bg-white px-4 py-16 dark:bg-sanny-moss-950 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sanny-moss-700">Perguntas frequentes</p>
              <h2 className="mt-3 font-brand text-3xl font-extrabold tracking-tight text-sanny-moss-950 sm:text-4xl">Ficou com alguma dúvida?</h2>
            </div>
            <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {questions.map(({ question, answer }) => (
                <details key={question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-extrabold text-slate-900 marker:hidden sm:text-base">
                    {question}
                    <ChevronDown className="h-5 w-5 shrink-0 text-sanny-moss-700 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 max-w-2xl pr-8 text-sm leading-6 text-slate-600">{answer}</p>
                </details>
              ))}
            </div>
            <div className="mt-10 rounded-3xl bg-sanny-moss-50 px-5 py-7 text-center dark:bg-sanny-moss-900 sm:px-8">
              <h3 className="font-brand text-2xl font-extrabold text-sanny-moss-950">Seu pet merece uma rotina mais leve.</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">Comece hoje a reunir saúde, gastos e informações importantes em um só lugar.</p>
              <button type="button" onClick={() => goToAuth(onSignUp)} className="button-lift mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-sanny-peach-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-sanny-peach-500 focus:outline-none focus:ring-4 focus:ring-sanny-peach-500/30">
                Quero Proteger meu Pet Agora <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white px-4 py-6 dark:border-sanny-moss-800 dark:bg-sanny-moss-950 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <Brand compact />
          <p className="text-xs text-slate-500">PetSanny Tutor · Mais organização para cuidar de quem você ama.</p>
          <a href="#inicio" className="text-xs font-bold text-sanny-moss-800 hover:underline">Voltar ao início</a>
        </div>
      </footer>
    </div>
  )
}
