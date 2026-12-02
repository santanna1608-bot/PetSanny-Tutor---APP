import { useRef, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileImage,
  FileText,
  FolderOpen,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { DOCUMENT_TYPES } from '../data/mockData'
import {
  formatDateBR,
  formatDateLongBR,
  formatFileSize,
  toLocalISODate,
} from '../utils/dateUtils'

function getCategoryStyle(category) {
  switch (category) {
    case 'Exame':
      return 'bg-sanny-moss-100 text-sanny-moss-800 border-sanny-moss-200 dark:bg-sanny-moss-800 dark:text-sanny-moss-100 dark:border-sanny-moss-700'
    case 'Receita':
      return 'bg-sanny-peach-100 text-sanny-peach-600 border-sanny-peach-200 dark:bg-sanny-peach-500/20 dark:text-sanny-peach-400 dark:border-sanny-peach-500/30'
    case 'Carteira de Vacina':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
    default:
      return 'bg-sanny-moss-50 text-sanny-moss-700 border-sanny-moss-200 dark:bg-sanny-moss-800/60 dark:text-sanny-moss-200 dark:border-sanny-moss-700'
  }
}

export function DocumentsTab({
  pet,
  onAddDocument,
  onDeleteDocument,
  onOpenDocument,
  isCloudMode = false,
}) {
  const fileInputRef = useRef(null)
  const [category, setCategory] = useState('Exame')
  const [docDate, setDocDate] = useState(toLocalISODate())
  const [customName, setCustomName] = useState('')
  const [feedback, setFeedback] = useState('')
  const [uploading, setUploading] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)

  async function handleFileSelected(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const saved = await onAddDocument(
        {
          name: customName.trim() || file.name,
          category,
          date: docDate || toLocalISODate(),
          size: formatFileSize(file.size),
          mimeType: file.type || 'application/octet-stream',
        },
        file
      )
      if (saved === false) return

      setCustomName('')
      setFeedback(
        isCloudMode
          ? `Arquivo "${file.name}" enviado para o Storage de ${pet.name}.`
          : `Arquivo "${file.name}" registrado no repositório de ${pet.name}.`
      )
      setTimeout(() => setFeedback(''), 3500)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleSymbolicQuickAdd(e) {
    e.preventDefault()
    if (!customName.trim()) {
      fileInputRef.current?.click()
      return
    }
    setUploading(true)
    try {
      const saved = await onAddDocument(
        {
          name: customName.trim(),
          category,
          date: docDate || toLocalISODate(),
          size: '240 KB',
          mimeType: 'application/pdf',
        },
        null
      )
      if (saved === false) return
      setFeedback(`Documento "${customName.trim()}" registrado com sucesso.`)
      setCustomName('')
      setTimeout(() => setFeedback(''), 3500)
    } finally {
      setUploading(false)
    }
  }

  const sortedDocs = [...pet.documents].sort((a, b) => b.date.localeCompare(a.date))
  const groupedByDate = sortedDocs.reduce((groups, doc) => {
    if (!groups[doc.date]) groups[doc.date] = []
    groups[doc.date].push(doc)
    return groups
  }, {})

  const orderedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a))

  return (
    <div className="space-y-4">
      {/* Área de Upload Simbólico */}
      <section className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-9 h-9 rounded-2xl bg-sanny-moss-100 text-sanny-moss-700 dark:bg-sanny-moss-800 dark:text-sanny-peach-400 flex items-center justify-center">
            <FolderOpen className="w-4 h-4" />
          </span>
          <div>
            <h1 className="font-brand text-lg font-extrabold text-sanny-moss-950 dark:text-sanny-cream leading-tight">
              Repositório de Documentos
            </h1>
            <p className="text-xs text-sanny-moss-600 dark:text-sanny-moss-300">
              Exames e receitas de {pet.name} organizados por data
            </p>
          </div>
        </div>

        <form onSubmit={handleSymbolicQuickAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              >
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
                Data do documento
              </label>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sanny-moss-700 dark:text-sanny-moss-200 mb-1">
              Título opcional (ou use o nome do arquivo)
            </label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Ex: Ultrassom_Abdominal.pdf"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sanny-moss-200 dark:border-sanny-moss-700 bg-white dark:bg-sanny-moss-950 text-sanny-moss-950 dark:text-sanny-cream text-sm focus:outline-none focus:ring-2 focus:ring-sanny-moss-500/30 focus:border-sanny-moss-600"
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            onChange={handleFileSelected}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 px-4 rounded-2xl border-2 border-dashed border-sanny-peach-400/80 dark:border-sanny-peach-400/50 bg-sanny-peach-100/60 dark:bg-sanny-peach-500/10 hover:bg-sanny-peach-100 dark:hover:bg-sanny-peach-500/20 text-sanny-moss-900 dark:text-sanny-peach-200 transition-colors flex items-center justify-center gap-2 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <UploadCloud className="w-4 h-4 text-sanny-peach-600 dark:text-sanny-peach-400" />
              <span>{uploading ? 'Enviando...' : 'Selecionar Arquivo do Dispositivo'}</span>
            </button>

            <button
              type="submit"
              disabled={uploading}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sanny-moss-600 to-sanny-moss-700 text-sanny-cream text-xs font-bold shadow-xs hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
            >
              {isCloudMode ? 'Salvar Registro na Nuvem' : 'Registrar Upload Simbólico'}
            </button>
          </div>
        </form>

        {feedback && (
          <div className="mt-3 px-3 py-2 rounded-2xl bg-sanny-moss-100 dark:bg-sanny-moss-800 border border-sanny-moss-300 dark:border-sanny-moss-700 text-sanny-moss-900 dark:text-sanny-cream text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sanny-moss-700 dark:text-sanny-peach-400 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </section>

      {/* Timeline de Documentos Organizados por Data */}
      <section className="space-y-3">
        {orderedDates.length === 0 ? (
          <div className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-8 text-center border border-sanny-moss-200/80 dark:border-sanny-moss-800">
            <p className="text-sm font-semibold text-sanny-moss-700 dark:text-sanny-cream">
              Nenhum documento salvo para {pet.name}.
            </p>
            <p className="text-xs text-sanny-moss-500 dark:text-sanny-moss-300 mt-1">
              Selecione um exame ou receita acima para organizar o histórico.
            </p>
          </div>
        ) : (
          orderedDates.map((dateKey) => (
            <div
              key={dateKey}
              className="bg-white dark:bg-sanny-moss-900 rounded-3xl p-4 border border-sanny-moss-200/80 dark:border-sanny-moss-800 shadow-xs transition-colors"
            >
              <div className="flex items-center gap-2 pb-2.5 mb-2.5 border-b border-sanny-moss-100 dark:border-sanny-moss-800">
                <Calendar className="w-4 h-4 text-sanny-moss-600 dark:text-sanny-peach-400" />
                <h2 className="font-brand text-xs font-extrabold uppercase tracking-wide text-sanny-moss-700 dark:text-sanny-moss-200">
                  {formatDateLongBR(dateKey)}
                </h2>
              </div>

              <div className="space-y-2">
                {groupedByDate[dateKey].map((doc) => {
                  const isImage = doc.mimeType?.startsWith('image/')
                  return (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-sanny-moss-50/80 dark:bg-sanny-moss-950/60 border border-sanny-moss-100 dark:border-sanny-moss-800"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="w-10 h-10 rounded-2xl bg-white dark:bg-sanny-moss-800 border border-sanny-moss-200/80 dark:border-sanny-moss-700 text-sanny-moss-700 dark:text-sanny-peach-400 flex items-center justify-center shrink-0">
                          {isImage ? (
                            <FileImage className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-sanny-moss-950 dark:text-sanny-cream truncate">
                            {doc.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${getCategoryStyle(
                                doc.category
                              )}`}
                            >
                              {doc.category}
                            </span>
                            <span className="text-[11px] text-sanny-moss-500 dark:text-sanny-moss-300">
                              {doc.size}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-2 rounded-xl text-sanny-moss-500 dark:text-sanny-moss-300 hover:text-sanny-moss-800 dark:hover:text-sanny-peach-400 hover:bg-sanny-moss-100 dark:hover:bg-sanny-moss-800 transition-colors cursor-pointer"
                          aria-label={`Visualizar detalhes de ${doc.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDocument(doc)}
                          className="p-2 rounded-xl text-sanny-moss-300 dark:text-sanny-moss-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          aria-label={`Remover ${doc.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* Modal de visualização simbólica do arquivo */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-sanny-moss-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white dark:bg-sanny-moss-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-sanny-moss-200 dark:border-sanny-moss-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-brand text-base font-extrabold text-sanny-moss-950 dark:text-sanny-cream">
                Detalhes do Documento
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-2 rounded-xl text-sanny-moss-500 hover:bg-sanny-moss-100 dark:text-sanny-moss-300 dark:hover:bg-sanny-moss-800"
                aria-label="Fechar detalhes"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl p-4 bg-sanny-moss-50 dark:bg-sanny-moss-950/70 border border-sanny-moss-200/80 dark:border-sanny-moss-800 space-y-2">
              <p className="text-sm font-bold text-sanny-moss-950 dark:text-sanny-cream break-all">
                {previewDoc.name}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-sanny-moss-700 dark:text-sanny-moss-200 pt-1">
                <div>
                  <span className="text-sanny-moss-500 dark:text-sanny-moss-300 block text-[11px]">
                    Categoria
                  </span>
                  <span className="font-semibold">{previewDoc.category}</span>
                </div>
                <div>
                  <span className="text-sanny-moss-500 dark:text-sanny-moss-300 block text-[11px]">
                    Data
                  </span>
                  <span className="font-semibold">{formatDateBR(previewDoc.date)}</span>
                </div>
                <div>
                  <span className="text-sanny-moss-500 dark:text-sanny-moss-300 block text-[11px]">
                    Tamanho
                  </span>
                  <span className="font-semibold">{previewDoc.size}</span>
                </div>
                <div>
                  <span className="text-sanny-moss-500 dark:text-sanny-moss-300 block text-[11px]">
                    Armazenamento
                  </span>
                  <span className="font-semibold text-sanny-moss-700 dark:text-sanny-peach-400">
                    {previewDoc.storagePath ? 'Supabase Storage' : 'Simbólico local'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              {previewDoc.storagePath && onOpenDocument && (
                <button
                  type="button"
                  onClick={() => onOpenDocument(previewDoc)}
                  className="flex-1 py-2.5 rounded-2xl bg-sanny-moss-600 hover:bg-sanny-moss-700 text-sanny-cream text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir Arquivo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="flex-1 py-2.5 rounded-2xl bg-sanny-moss-800 hover:bg-sanny-moss-900 text-sanny-cream text-xs font-bold transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

