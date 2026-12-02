import { useRef, useState } from 'react'
import {
  Plus,
  X,
  Check,
  Sun,
  Moon,
  LogOut,
  Cloud,
  LogIn,
  Shield,
  Camera,
  HelpCircle,
  Trash2,
} from 'lucide-react'
import logoPetSanny from '../assets/logo-petsanny.png'
import { PetAvatar } from './PetAvatar'
import { MONTHLY_PLAN, SUBSCRIPTION_PLANS } from '../data/subscriptionPlans'
import {
  calculatePetAgeLabel,
  formatCurrencyBRL,
  normalizeWeightLabel,
  toLocalISODate,
} from '../utils/dateUtils'

export function HeaderPetSelector({
  pets,
  selectedPetId,
  onSelectPet,
  onAddPet,
  onDeletePet,
  theme,
  onToggleTheme,
  userEmail = null,
  isSupabaseConfigured = false,
  isAdmin = false,
  onOpenAdminPanel = null,
  onOpenTutorial = null,
  onSignOut = null,
  onRequestLogin = null,
}) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [petToDeleteId, setPetToDeleteId] = useState(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deletingPet, setDeletingPet] = useState(false)
  const [name, setName] = useState('')
  const [species, setSpecies] = useState('Cão')
  const [breed, setBreed] = useState('')
  const [ageMode, setAgeMode] = useState('birthdate')
  const [birthDate, setBirthDate] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [planName, setPlanName] = useState(MONTHLY_PLAN.name)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [savingPet, setSavingPet] = useState(false)
  const photoInputRef = useRef(null)
  const petToDelete = pets.find((pet) => pet.id === petToDeleteId) || null

  async function handleConfirmDeletePet() {
    if (!petToDelete || deleteConfirmation.trim() !== petToDelete.name) return
    setDeletingPet(true)
    setDeleteError('')
    try {
      await onDeletePet(petToDelete.id)
      setPetToDeleteId(null)
      setDeleteConfirmation('')
    } catch (error) {
      setDeleteError(error?.message || 'Não foi possível excluir o pet. Tente novamente.')
    } finally {
      setDeletingPet(false)
    }
  }

  function handleSelectPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function clearSelectedPhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(null)
    setPhotoPreview('')
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  async function handleCreatePet(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSavingPet(true)
    const computedAge =
      ageMode === 'birthdate' && birthDate
        ? calculatePetAgeLabel(birthDate)
        : age.trim() || '1 ano'

    try {
      await onAddPet({
        name: name.trim(),
        species,
        breed: breed.trim() || 'SRD',
        birthDate: ageMode === 'birthdate' && birthDate ? birthDate : null,
        age: computedAge,
        weight: normalizeWeightLabel(weight),
        planName,
        photoFile,
      })
      setName('')
      setBreed('')
      setBirthDate('')
      setAge('')
      setWeight('')
      setPlanName(MONTHLY_PLAN.name)
      setAgeMode('birthdate')
      clearSelectedPhoto()
      setShowAddModal(false)
    } finally {
      setSavingPet(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-sanny-moss-900/95 backdrop-blur-md border-b border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <div className="px-4 pt-3 pb-2.5">
          {/* Linha superior: Identidade visual PetSanny Tutor + Tema Claro/Escuro */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <img
                src={logoPetSanny}
                alt="Logo PetSanny"
                className="w-10 h-10 rounded-xl object-cover shadow-xs ring-1 ring-sanny-moss-300/70 dark:ring-sanny-moss-700"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-brand font-extrabold text-lg tracking-tight text-sanny-moss-950 dark:text-sanny-cream leading-none">
                    PetSanny
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full bg-sanny-moss-600 text-sanny-cream dark:bg-sanny-peach-400 dark:text-sanny-moss-950">
                    Tutor
                  </span>
                </div>
                <p className="text-[11px] text-sanny-moss-700/80 dark:text-sanny-moss-300 mt-0.5 flex items-center gap-1">
                  {userEmail ? (
                    <>
                      <Cloud className="w-3 h-3 text-sanny-moss-600 dark:text-sanny-peach-400" />
                      <span className="truncate max-w-[155px]">{userEmail}</span>
                    </>
                  ) : (
                    <span>Gestão inteligente • Modo local</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {isAdmin && onOpenAdminPanel && (
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  title="Voltar ao Painel Admin"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sanny-peach-400 text-sanny-moss-950 text-[11px] font-extrabold hover:bg-sanny-peach-500 transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </button>
              )}

              {onOpenTutorial && (
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  title="Como usar o aplicativo"
                  className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
                  aria-label="Abrir tutorial do aplicativo"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 bg-sanny-moss-50 dark:bg-sanny-moss-800 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-700 transition-colors cursor-pointer"
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              {userEmail && onSignOut ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sair da conta"
                  className="p-2 rounded-xl text-sanny-moss-600 dark:text-sanny-moss-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800 transition-colors cursor-pointer"
                  aria-label="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : isSupabaseConfigured && onRequestLogin ? (
                <button
                  type="button"
                  onClick={onRequestLogin}
                  title="Entrar com Supabase"
                  className="p-2 rounded-xl text-sanny-moss-700 dark:text-sanny-peach-400 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800 transition-colors cursor-pointer"
                  aria-label="Entrar com Supabase"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Seletor de Pets no topo (Alternância rápida Mobile First) */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            role="tablist"
            aria-label="Selecionar perfil de pet"
          >
            {pets.map((pet) => {
              const isSelected = pet.id === selectedPetId
              return (
                <button
                  key={pet.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectPet(pet.id)}
                  className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-2xl border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream border-transparent shadow-sm shadow-sanny-moss-700/25 dark:from-sanny-moss-600 dark:to-sanny-moss-500'
                      : 'bg-sanny-moss-50/80 dark:bg-sanny-moss-800/70 text-sanny-moss-900 dark:text-sanny-cream border-sanny-moss-200/80 dark:border-sanny-moss-700 hover:border-sanny-peach-400 dark:hover:border-sanny-peach-400'
                  }`}
                >
                  <PetAvatar
                    species={pet.species}
                    theme={pet.accentTheme}
                    avatarUrl={pet.avatarUrl}
                    size="sm"
                    className={isSelected ? 'ring-2 ring-sanny-peach-400/90' : ''}
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold leading-tight">{pet.name}</div>
                    <div
                      className={`text-[10px] leading-tight ${
                        isSelected
                          ? 'text-sanny-peach-200'
                          : 'text-sanny-moss-600/80 dark:text-sanny-moss-300'
                      }`}
                    >
                      {pet.species}
                    </div>
                  </div>
                </button>
              )
            })}

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1 px-3 py-2.5 rounded-2xl border border-dashed border-sanny-peach-500/70 dark:border-sanny-peach-400/60 bg-sanny-peach-100/70 dark:bg-sanny-peach-500/15 text-sanny-moss-800 dark:text-sanny-peach-200 hover:bg-sanny-peach-100 dark:hover:bg-sanny-peach-500/25 text-xs font-semibold shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Pet</span>
            </button>
            {selectedPetId && onDeletePet && (
              <button
                type="button"
                onClick={() => {
                  setDeleteError('')
                  setDeleteConfirmation('')
                  setPetToDeleteId(selectedPetId)
                }}
                aria-label={`Excluir ${pets.find((pet) => pet.id === selectedPetId)?.name || 'pet'}`}
                className="flex items-center gap-1 px-3 py-2.5 rounded-2xl border border-rose-200 dark:border-rose-900/80 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-xs font-semibold shrink-0 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir pet</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modal rápido para adicionar novo pet */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-sanny-moss-200 dark:border-sanny-moss-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                Adicionar Perfil de Pet
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-xl text-sanny-moss-500 hover:bg-sanny-moss-100 dark:text-sanny-moss-300 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePet} className="space-y-3.5">
              {/* Foto opcional do animal */}
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-200/70 dark:border-sanny-moss-800">
                <PetAvatar
                  species={species}
                  theme="moss"
                  avatarUrl={photoPreview || null}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-sanny-moss-900 dark:text-sanny-cream">
                    Foto do animal (opcional)
                  </p>
                  <p className="text-[11px] text-sanny-moss-600 dark:text-sanny-moss-300">
                    Envie da galeria ou câmera
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSelectPhoto}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sanny-moss-600 text-sanny-cream text-[11px] font-bold hover:bg-sanny-moss-700 cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                      <span>{photoPreview ? 'Trocar foto' : 'Escolher foto'}</span>
                    </button>
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={clearSelectedPhoto}
                        className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                  Nome do Pet *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Mel, Bob, Mia..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Espécie
                  </label>
                  <select
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                  >
                    <option value="Cão">Cão</option>
                    <option value="Gato">Gato</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Raça
                  </label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="Ex: Poodle, SRD"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                  Plano
                </label>
                <select
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                >
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <option key={plan.name} value={plan.name}>
                      {plan.name} — {formatCurrencyBRL(plan.price)}{plan.billingSuffix}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200">
                      {ageMode === 'birthdate' ? 'Data de Nascimento' : 'Idade aproximada'}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setAgeMode((m) => (m === 'birthdate' ? 'manual' : 'birthdate'))
                      }
                      className="text-[11px] font-bold text-sanny-moss-600 dark:text-sanny-peach-400 hover:underline cursor-pointer"
                    >
                      {ageMode === 'birthdate' ? 'Digitar idade' : 'Usar calendário'}
                    </button>
                  </div>

                  {ageMode === 'birthdate' ? (
                    <>
                      <input
                        type="date"
                        max={toLocalISODate()}
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                      />
                      {birthDate && (
                        <p className="text-[11px] font-semibold text-sanny-moss-600 dark:text-sanny-peach-400 mt-1">
                          Idade: {calculatePetAgeLabel(birthDate)}
                        </p>
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="Ex: 2 anos"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                    Peso (kg)
                  </label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Ex: 8,5 kg"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPet}
                className="w-full mt-2 py-3 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{savingPet ? 'Salvando perfil...' : 'Criar Perfil'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {petToDelete && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-pet-title"
            className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-rose-200 dark:border-rose-900/80 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h2 id="delete-pet-title" className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                  Excluir {petToDelete.name}?
                </h2>
                <p className="text-sm text-sanny-moss-700 dark:text-sanny-moss-200 mt-1">
                  Esta ação apaga o perfil e os dados vinculados, incluindo prontuário, despesas, documentos e pagamentos. Não é possível desfazer.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="delete-pet-confirmation" className="block text-xs font-bold text-sanny-moss-800 dark:text-sanny-moss-100 mb-1.5">
                Para confirmar, digite <strong>{petToDelete.name}</strong>
              </label>
              <input
                id="delete-pet-confirmation"
                type="text"
                autoComplete="off"
                value={deleteConfirmation}
                onChange={(event) => setDeleteConfirmation(event.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm"
              />
            </div>

            {deleteError && (
              <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 rounded-xl">
                {deleteError}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                disabled={deletingPet}
                onClick={() => setPetToDeleteId(null)}
                className="flex-1 py-3 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 text-sanny-moss-800 dark:text-sanny-cream text-sm font-bold disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingPet || deleteConfirmation.trim() !== petToDelete.name}
                onClick={handleConfirmDeletePet}
                className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold disabled:opacity-50"
              >
                {deletingPet ? 'Excluindo…' : 'Excluir pet e dados'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
