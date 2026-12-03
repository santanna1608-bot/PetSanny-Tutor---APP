import { useEffect, useState } from 'react'
import { AlertCircle, CloudOff, Database, Loader2, Sparkles, X } from 'lucide-react'
import { HeaderPetSelector } from './components/HeaderPetSelector'
import { DashboardTab } from './components/DashboardTab'
import { HealthTab } from './components/HealthTab'
import { FinanceTab } from './components/FinanceTab'
import { DocumentsTab } from './components/DocumentsTab'
import { BottomNav } from './components/BottomNav'
import { AuthScreen } from './components/AuthScreen'
import { LandingPage } from './components/LandingPage'
import { AdminDashboard } from './components/AdminDashboard'
import { InstallPwaBanner } from './components/InstallPwaBanner'
import { TutorialModal } from './components/TutorialModal'
import { addDaysISO } from './utils/dateUtils'
import { DEFAULT_PLAN, getPlanDurationDays, getSubscriptionPlan } from './data/subscriptionPlans'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import {
  addDocumentDB,
  addExpenseDB,
  addHealthRecordDB,
  createPetRecord,
  deleteDocumentDB,
  deleteExpenseDB,
  deleteHealthRecordDB,
  deletePetRecord,
  fetchUserPetsData,
  fetchUserProfile,
  getDocumentDownloadUrl,
  removePetAvatar,
  toggleHealthStatusDB,
  updatePetDetailsDB,
  uploadPetAvatar,
} from './services/supabaseService'

const STORAGE_KEY = 'petsanny_tutor_state_v1'
const THEME_STORAGE_KEY = 'petsanny_tutor_theme_v1'
const TUTORIAL_SEEN_KEY = 'petsanny_tutor_tutorial_seen_v1'
const DEMO_PET_IDS = new Set(['pet-thor', 'pet-luna', 'pet-pipoca'])

function getTutorialSeenKey(userId = null) {
  return userId ? `${TUTORIAL_SEEN_KEY}_${userId}` : TUTORIAL_SEEN_KEY
}

function hasSeenTutorial(userId = null) {
  try {
    return localStorage.getItem(getTutorialSeenKey(userId)) === 'true'
  } catch {
    return false
  }
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  } catch {
    // Fallback para modo claro
  }
  return 'light'
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.pets)) {
        const pets = parsed.pets.filter((pet) => !DEMO_PET_IDS.has(pet.id))
        return {
          pets,
          selectedPetId: pets.some((pet) => pet.id === parsed.selectedPetId)
            ? parsed.selectedPetId
            : pets[0]?.id || null,
        }
      }
    }
  } catch {
    // Ignora falhas de leitura do localStorage; começa sem dados de demonstração.
  }

  return {
    pets: [],
    selectedPetId: null,
  }
}

export default function App() {
  const [localState, setLocalState] = useState(loadLocalState)
  const [cloudState, setCloudState] = useState({ pets: [], selectedPetId: null })
  const [session, setSession] = useState(null)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [userRole, setUserRole] = useState('tutor')
  const [viewMode, setViewMode] = useState('tutor')
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [forceDemoMode, setForceDemoMode] = useState(false)
  const [authView, setAuthView] = useState('landing')
  const [cloudLoading, setCloudLoading] = useState(false)
  const [cloudError, setCloudError] = useState('')
  const [showSetupBanner, setShowSetupBanner] = useState(!isSupabaseConfigured)
  const [theme, setTheme] = useState(loadInitialTheme)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showTutorial, setShowTutorial] = useState(() => !hasSeenTutorial())

  const isCloudMode = Boolean(isSupabaseConfigured && session?.user && !forceDemoMode)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')

    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#141c11' : '#4e6b42')
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignora erro de cota caso localStorage esteja restrito
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localState))
    } catch {
      // Ignora erro de cota caso localStorage esteja restrito
    }
  }, [localState])

  // Monitoramento de sessão Supabase
  useEffect(() => {
    if (!supabase) return

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const nextSession = data.session ?? null
      setSession(nextSession)
      if (nextSession?.user?.id) {
        setShowTutorial(!hasSeenTutorial(nextSession.user.id))
      }
      setAuthReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession ?? null)
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
      }
      if (event === 'SIGNED_OUT') {
        setAuthView('landing')
      }
      if (nextSession) {
        setForceDemoMode(false)
        setShowTutorial(!hasSeenTutorial(nextSession.user.id))
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // Carrega perfil (tutor/admin) e dados do usuário quando logado no Supabase
  useEffect(() => {
    if (!isCloudMode || !session?.user?.id) {
      setUserRole('tutor')
      setViewMode('tutor')
      return
    }

    let cancelled = false
    setCloudLoading(true)
    setCloudError('')

    Promise.all([
      fetchUserProfile(session.user.id, session.user.email || ''),
      fetchUserPetsData(session.user.id),
    ])
      .then(([profile, pets]) => {
        if (cancelled) return
        const role = profile?.role === 'admin' ? 'admin' : 'tutor'
        setUserRole(role)
        setViewMode(role === 'admin' ? 'admin' : 'tutor')
        setCloudState((prev) => ({
          pets,
          selectedPetId:
            pets.find((p) => p.id === prev.selectedPetId)?.id ||
            pets[0]?.id ||
            null,
        }))
      })
      .catch((err) => {
        if (cancelled) return
        setCloudError(
          err?.message ||
            'Erro ao carregar dados do Supabase. Verifique se o SQL schema foi executado.'
        )
      })
      .finally(() => {
        if (!cancelled) setCloudLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isCloudMode, session?.user?.id, session?.user?.email])

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  function handleCloseTutorial() {
    setShowTutorial(false)
    try {
      localStorage.setItem(
        getTutorialSeenKey(isCloudMode ? session?.user?.id : null),
        'true'
      )
    } catch {
      // Ignora erro de armazenamento local
    }
  }

  // Tela de Login quando Supabase está configurado e não há sessão ativa
  if (isSupabaseConfigured && !authReady) {
    return (
      <div className="min-h-screen bg-sanny-moss-50 dark:bg-sanny-moss-950 flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-sanny-moss-600 dark:text-sanny-peach-400" />
      </div>
    )
  }

  if (isSupabaseConfigured && (passwordRecovery || (!session && !forceDemoMode))) {
    if (!passwordRecovery && authView === 'landing') {
      return (
        <LandingPage
          onLogin={() => setAuthView('login')}
          onSignUp={() => setAuthView('signup')}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
      )
    }

    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onUseDemoMode={() => setForceDemoMode(true)}
        initialMode={authView === 'signup' ? 'signup' : 'login'}
        onBackToLanding={passwordRecovery ? null : () => setAuthView('landing')}
        isPasswordRecovery={passwordRecovery}
        onRecoveryComplete={() => setPasswordRecovery(false)}
      />
    )
  }

  const activeState = isCloudMode ? cloudState : localState
  const setActiveState = isCloudMode ? setCloudState : setLocalState

  const selectedPet =
    activeState.pets.find((p) => p.id === activeState.selectedPetId) ||
    activeState.pets[0] ||
    null

  const pendingHealthCount = selectedPet
    ? selectedPet.healthRecords.filter((item) => item.status === 'Pendente').length
    : 0

  function updateSelectedPetState(updater) {
    if (!selectedPet) return
    setActiveState((prev) => ({
      ...prev,
      pets: prev.pets.map((pet) =>
        pet.id === selectedPet.id ? updater(pet) : pet
      ),
    }))
  }

  function handleSelectPet(petId) {
    setActiveState((prev) => ({ ...prev, selectedPetId: petId }))
  }

  async function handleDeletePet(petId) {
    if (isCloudMode) {
      const result = await deletePetRecord(session.user.id, petId)
      setCloudState((prev) => {
        const pets = prev.pets.filter((pet) => pet.id !== petId)
        return {
          pets,
          selectedPetId:
            prev.selectedPetId === petId
              ? pets[0]?.id || null
              : prev.selectedPetId,
        }
      })
      if (result.cleanupError) {
        setCloudError('O pet foi excluído, mas alguns arquivos não puderam ser removidos do armazenamento.')
      } else {
        setCloudError('')
      }
    } else {
      setLocalState((prev) => {
        const pets = prev.pets.filter((pet) => pet.id !== petId)
        return {
          pets,
          selectedPetId:
            prev.selectedPetId === petId
              ? pets[0]?.id || null
              : prev.selectedPetId,
        }
      })
    }
    setActiveTab('dashboard')
  }

  async function handleSignOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setAuthView('landing')
    setCloudState({ pets: [], selectedPetId: null })
    setUserRole('tutor')
    setViewMode('tutor')
    setActiveTab('dashboard')
  }

  if (isCloudMode && userRole === 'admin' && viewMode === 'admin') {
    return (
      <AdminDashboard
        userEmail={session?.user?.email || ''}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSignOut={handleSignOut}
        onSwitchToTutorView={() => setViewMode('tutor')}
      />
    )
  }

  async function handleAddPet(newPetInput) {
    const themes = ['moss', 'peach', 'sage']
    const accentTheme = themes[activeState.pets.length % themes.length]

    if (isCloudMode) {
      try {
        setCloudError('')
        let created = await createPetRecord(session.user.id, {
          ...newPetInput,
          accentTheme,
        nextRenewal: addDaysISO(getPlanDurationDays(newPetInput.planName)),
        })
        if (newPetInput.photoFile) {
          const { avatarPath, avatarUrl } = await uploadPetAvatar(
            session.user.id,
            created.id,
            newPetInput.photoFile
          )
          created = { ...created, avatarPath, avatarUrl }
        }
        setCloudState((prev) => ({
          pets: [...prev.pets, created],
          selectedPetId: created.id,
        }))
        setActiveTab('dashboard')
      } catch (err) {
        setCloudError(err?.message || 'Erro ao criar perfil do pet.')
      }
      return
    }

    let localAvatarUrl = null
    if (newPetInput.photoFile) {
      localAvatarUrl = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () =>
          resolve(typeof reader.result === 'string' ? reader.result : null)
        reader.onerror = () => resolve(null)
        reader.readAsDataURL(newPetInput.photoFile)
      })
    }

    const selectedPlan = getSubscriptionPlan(newPetInput.planName || DEFAULT_PLAN.name)
    const newPet = {
      id: `pet-${Date.now()}`,
      name: newPetInput.name,
      species: newPetInput.species,
      breed: newPetInput.breed,
      birthDate: newPetInput.birthDate || null,
      age: newPetInput.age,
      weight: newPetInput.weight,
      accentTheme,
      avatarUrl: localAvatarUrl,
      subscription: {
        plan: selectedPlan.name,
        status: 'Ativo',
        price: selectedPlan.price,
        nextRenewal: addDaysISO(selectedPlan.periodDays),
        perks: selectedPlan.perks,
      },
      healthRecords: [],
      expenses: [],
      documents: [],
    }

    setLocalState((prev) => ({
      pets: [...prev.pets, newPet],
      selectedPetId: newPet.id,
    }))
    setActiveTab('dashboard')
  }

  async function handleUploadPetAvatar(file) {
    if (!selectedPet) return

    if (isCloudMode) {
      try {
        setCloudError('')
        const { avatarPath, avatarUrl } = await uploadPetAvatar(
          session.user.id,
          selectedPet.id,
          file
        )
        updateSelectedPetState((pet) => ({ ...pet, avatarPath, avatarUrl }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao enviar foto do pet.')
      }
      return
    }

    // Modo local: converte para DataURL para persistir também no navegador
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSelectedPetState((pet) => ({ ...pet, avatarUrl: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleRemovePetAvatar() {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        await removePetAvatar(
          session.user.id,
          selectedPet.id,
          selectedPet.avatarPath
        )
        updateSelectedPetState((pet) => ({
          ...pet,
          avatarPath: null,
          avatarUrl: null,
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao remover foto do pet.')
      }
      return
    }

    updateSelectedPetState((pet) => ({ ...pet, avatarUrl: null }))
  }

  async function handleUpdatePetDetails({ age, weight, birthDate }) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        await updatePetDetailsDB(session.user.id, selectedPet.id, {
          age,
          weight,
          birthDate,
        })
        updateSelectedPetState((pet) => ({
          ...pet,
          age,
          weight,
          birthDate: birthDate === undefined ? pet.birthDate ?? null : birthDate,
        }))
        return true
      } catch (err) {
        setCloudError(err?.message || 'Erro ao atualizar dados do pet.')
        return false
      }
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      age,
      weight,
      birthDate: birthDate === undefined ? pet.birthDate ?? null : birthDate,
    }))
    return true
  }

  async function handleAddHealthRecord(record) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        const created = await addHealthRecordDB(
          session.user.id,
          selectedPet.id,
          record
        )
        updateSelectedPetState((pet) => ({
          ...pet,
          healthRecords: [created, ...pet.healthRecords],
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao salvar registro de saúde.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      healthRecords: [{ ...record, id: `h-${Date.now()}` }, ...pet.healthRecords],
    }))
  }

  async function handleToggleHealthStatus(recordId) {
    if (!selectedPet) return
    const target = selectedPet.healthRecords.find((item) => item.id === recordId)
    if (!target) return
    const nextStatus = target.status === 'Concluído' ? 'Pendente' : 'Concluído'

    if (isCloudMode) {
      try {
        setCloudError('')
        await toggleHealthStatusDB(session.user.id, recordId, nextStatus)
        updateSelectedPetState((pet) => ({
          ...pet,
          healthRecords: pet.healthRecords.map((item) =>
            item.id === recordId ? { ...item, status: nextStatus } : item
          ),
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao atualizar status.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      healthRecords: pet.healthRecords.map((item) =>
        item.id === recordId ? { ...item, status: nextStatus } : item
      ),
    }))
  }

  async function handleDeleteHealthRecord(recordId) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        await deleteHealthRecordDB(session.user.id, recordId)
        updateSelectedPetState((pet) => ({
          ...pet,
          healthRecords: pet.healthRecords.filter((item) => item.id !== recordId),
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao excluir registro de saúde.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      healthRecords: pet.healthRecords.filter((item) => item.id !== recordId),
    }))
  }

  async function handleAddExpense(expense) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        const created = await addExpenseDB(
          session.user.id,
          selectedPet.id,
          expense
        )
        updateSelectedPetState((pet) => ({
          ...pet,
          expenses: [created, ...pet.expenses],
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao salvar despesa.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      expenses: [{ ...expense, id: `e-${Date.now()}` }, ...pet.expenses],
    }))
  }

  async function handleDeleteExpense(expenseId) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        await deleteExpenseDB(session.user.id, expenseId)
        updateSelectedPetState((pet) => ({
          ...pet,
          expenses: pet.expenses.filter((item) => item.id !== expenseId),
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao remover despesa.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      expenses: pet.expenses.filter((item) => item.id !== expenseId),
    }))
  }

  async function handleAddDocument(doc, file = null) {
    if (!selectedPet) return
    if (isCloudMode) {
      try {
        setCloudError('')
        const created = await addDocumentDB(
          session.user.id,
          selectedPet.id,
          doc,
          file
        )
        updateSelectedPetState((pet) => ({
          ...pet,
          documents: [created, ...pet.documents],
        }))
        return true
      } catch (err) {
        setCloudError(err?.message || 'Erro ao enviar documento para o Storage.')
        return false
      }
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      documents: [{ ...doc, id: `d-${Date.now()}` }, ...pet.documents],
    }))
    return true
  }

  async function handleOpenDocument(doc) {
    if (!doc.storagePath || !isCloudMode) return
    const url = await getDocumentDownloadUrl(doc.storagePath)
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      setCloudError('Não foi possível gerar o link do arquivo.')
    }
  }

  async function handleDeleteDocument(docOrId) {
    if (!selectedPet) return
    const doc =
      typeof docOrId === 'string'
        ? selectedPet.documents.find((d) => d.id === docOrId)
        : docOrId
    if (!doc) return

    if (isCloudMode) {
      try {
        setCloudError('')
        await deleteDocumentDB(session.user.id, doc)
        updateSelectedPetState((pet) => ({
          ...pet,
          documents: pet.documents.filter((item) => item.id !== doc.id),
        }))
      } catch (err) {
        setCloudError(err?.message || 'Erro ao remover documento.')
      }
      return
    }

    updateSelectedPetState((pet) => ({
      ...pet,
      documents: pet.documents.filter((item) => item.id !== doc.id),
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sanny-moss-100/80 via-sanny-moss-50 to-sanny-peach-100/40 dark:from-sanny-moss-950 dark:via-sanny-moss-950 dark:to-sanny-moss-900 flex justify-center transition-colors duration-200">
      <div className="w-full max-w-md min-h-screen bg-sanny-moss-50/70 dark:bg-sanny-moss-950/90 sm:shadow-xl sm:border-x sm:border-sanny-moss-200/80 dark:sm:border-sanny-moss-800 flex flex-col relative transition-colors duration-200">
        <HeaderPetSelector
          pets={activeState.pets}
          selectedPetId={selectedPet?.id || null}
          onSelectPet={handleSelectPet}
          onAddPet={handleAddPet}
          onDeletePet={handleDeletePet}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          userEmail={isCloudMode ? session?.user?.email : null}
          isSupabaseConfigured={isSupabaseConfigured}
          isAdmin={isCloudMode && userRole === 'admin'}
          onOpenAdminPanel={() => setViewMode('admin')}
          onOpenTutorial={() => setShowTutorial(true)}
          onSignOut={isCloudMode ? handleSignOut : null}
          onRequestLogin={() => setForceDemoMode(false)}
        />

        <main className="flex-1 px-4 pt-4 pb-24 space-y-3">
          <InstallPwaBanner />

          {/* Aviso discreto quando .env.local do Supabase ainda não foi configurado */}
          {!isSupabaseConfigured && showSetupBanner && (
            <div className="rounded-2xl p-3 bg-sanny-peach-100/80 dark:bg-sanny-moss-900 border border-sanny-peach-400/50 dark:border-sanny-moss-700 flex items-start gap-2.5 text-xs">
              <Database className="w-4 h-4 text-sanny-peach-600 dark:text-sanny-peach-400 shrink-0 mt-0.5" />
              <div className="flex-1 text-sanny-moss-900 dark:text-sanny-cream/90">
                <p className="font-bold">Modo local ativo (sem .env.local)</p>
                <p className="text-[11px] text-sanny-moss-700 dark:text-sanny-moss-300 mt-0.5">
                  Preencha <code className="font-mono">.env.local</code> e execute{' '}
                  <code className="font-mono">supabase/schema.sql</code> para ativar login e nuvem.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSetupBanner(false)}
                className="p-1 rounded-lg text-sanny-moss-600 dark:text-sanny-moss-300 hover:bg-white/60 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar aviso"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {cloudError && (
            <div className="rounded-2xl p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1">{cloudError}</span>
              <button
                type="button"
                onClick={() => setCloudError('')}
                className="p-0.5"
                aria-label="Fechar erro"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isCloudMode && cloudLoading ? (
            <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-10 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
              <Loader2 className="w-6 h-6 animate-spin text-sanny-moss-600 dark:text-sanny-peach-400 mx-auto" />
              <p className="text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mt-2">
                Sincronizando seus pets com o Supabase...
              </p>
            </div>
          ) : !selectedPet ? (
            <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-6 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sanny-moss-100 dark:bg-sanny-moss-800 text-sanny-moss-700 dark:text-sanny-peach-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                  Bem-vindo ao PetSanny Tutor!
                </h2>
                <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300 mt-1">
                  Ainda não há pets cadastrados. Crie o primeiro perfil pelo botão{' '}
                  <strong>+ Novo Pet</strong> acima.
                </p>
              </div>
            </div>
          ) : selectedPet ? (
            <>
              {activeTab === 'dashboard' && (
                <DashboardTab
                  pet={selectedPet}
                  onNavigate={setActiveTab}
                  onToggleHealthStatus={handleToggleHealthStatus}
                  onUploadPetAvatar={handleUploadPetAvatar}
                  onRemovePetAvatar={handleRemovePetAvatar}
                  onUpdatePetDetails={handleUpdatePetDetails}
                />
              )}

              {activeTab === 'health' && (
                <HealthTab
                  pet={selectedPet}
                  onAddHealthRecord={handleAddHealthRecord}
                  onToggleHealthStatus={handleToggleHealthStatus}
                  onDeleteHealthRecord={handleDeleteHealthRecord}
                />
              )}

              {activeTab === 'finance' && (
                <FinanceTab
                  pet={selectedPet}
                  onAddExpense={handleAddExpense}
                  onDeleteExpense={handleDeleteExpense}
                />
              )}

              {activeTab === 'documents' && (
                <DocumentsTab
                  pet={selectedPet}
                  onAddDocument={handleAddDocument}
                  onDeleteDocument={handleDeleteDocument}
                  onOpenDocument={handleOpenDocument}
                  isCloudMode={isCloudMode}
                />
              )}
            </>
          ) : (
            <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-8 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
              <CloudOff className="w-6 h-6 mx-auto text-sanny-moss-400" />
              <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300 mt-2">
                Nenhum pet disponível.
              </p>
            </div>
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          pendingHealthCount={pendingHealthCount}
        />

        <TutorialModal
          isOpen={showTutorial}
          onClose={handleCloseTutorial}
          variant="tutor"
          onNavigateTab={setActiveTab}
        />
      </div>
    </div>
  )
}
