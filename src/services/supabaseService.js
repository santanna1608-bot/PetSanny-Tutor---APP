import { supabase } from '../lib/supabase'
import { createInitialPetsData } from '../data/mockData'
import { addDaysISO, calculatePetAgeLabel } from '../utils/dateUtils'

const BUCKET_NAME = 'pet-files'

export const SINGLE_PLAN = {
  name: 'Plano PetSanny',
  price: 47.0,
  perks: [
    'Prontuário digital do pet',
    'Lembretes de vacinas e remédios',
    'Repositório de exames e receitas',
  ],
}

export const FREE_ACCESS_PLAN = {
  name: 'Acesso Livre',
  price: 0,
  perks: [
    'Acesso gratuito (Cortesia PetSanny)',
    'Prontuário digital e lembretes',
    'Repositório ilimitado de exames',
  ],
}

export const SUBSCRIPTION_PLANS = [SINGLE_PLAN]

export const PAYMENT_METHODS = ['Pix', 'Cartão', 'Boleto', 'Dinheiro']

export async function fetchUserProfile(userId, fallbackEmail = '') {
  if (!supabase || !userId) {
    return { id: userId, email: fallbackEmail, role: 'tutor', free_access: false }
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data) {
    return { id: userId, email: fallbackEmail, role: 'tutor', free_access: false }
  }
  return {
    id: data.id,
    email: data.email || fallbackEmail,
    role: data.role || 'tutor',
    free_access: Boolean(data.free_access),
  }
}

export async function fetchAllSubscriptionsAdmin() {
  const [petsRes, profilesRes, paymentsRes, freeEmailsRes] = await Promise.all([
    supabase.from('pets').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase
      .from('subscription_payments')
      .select('*')
      .order('paid_at', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('free_access_emails')
      .select('*')
      .order('created_at', { ascending: false }),
  ])

  if (petsRes.error) throw petsRes.error
  if (profilesRes.error) throw profilesRes.error

  const profilesRows = profilesRes.data || []
  const profilesMap = Object.fromEntries(profilesRows.map((prof) => [prof.id, prof]))
  const petsRows = petsRes.data || []
  const petsMap = Object.fromEntries(petsRows.map((pet) => [pet.id, pet]))

  const hasWhatsappColumn =
    profilesRows.length === 0 || 'whatsapp' in profilesRows[0]
  const hasFreeAccessColumn =
    profilesRows.length === 0 || 'free_access' in profilesRows[0]
  const financeMigrationReady = !paymentsRes.error && hasWhatsappColumn
  const freeAccessReady = !freeEmailsRes.error && hasFreeAccessColumn

  const avatarUrls = await Promise.all(
    petsRows.map((row) => createSignedUrlSafe(row.avatar_path))
  )

  const subscriptions = petsRows.map((row, idx) => ({
    id: row.id,
    userId: row.user_id,
    tutorEmail: profilesMap[row.user_id]?.email || 'Tutor sem e-mail',
    tutorWhatsapp: profilesMap[row.user_id]?.whatsapp || '',
    tutorFreeAccess: Boolean(profilesMap[row.user_id]?.free_access),
    petName: row.name,
    species: row.species,
    breed: row.breed,
    accentTheme: row.accent_theme || 'moss',
    avatarUrl: avatarUrls[idx] || null,
    planName: row.plan_name,
    planStatus: row.plan_status,
    planPrice: Number(row.plan_price),
    nextRenewal: row.next_renewal,
    createdAt: row.created_at,
  }))

  const payments = paymentsRes.error
    ? []
    : (paymentsRes.data || []).map((p) => ({
        id: p.id,
        petId: p.pet_id,
        userId: p.user_id,
        petName: petsMap[p.pet_id]?.name || 'Pet',
        tutorEmail: profilesMap[p.user_id]?.email || 'Tutor',
        planName: p.plan_name,
        amount: Number(p.amount),
        method: p.method,
        paidAt: p.paid_at,
        notes: p.notes || '',
      }))

  const invitesRows = freeEmailsRes.error ? [] : freeEmailsRes.data || []
  const invitesMap = Object.fromEntries(
    invitesRows.map((inv) => [inv.email.toLowerCase(), inv])
  )

  // Unifica usuários com free_access = true e e-mails pré-autorizados
  const freeAccessMap = new Map()
  for (const prof of profilesRows) {
    if (prof.free_access) {
      const emailKey = (prof.email || '').toLowerCase()
      freeAccessMap.set(emailKey || prof.id, {
        email: prof.email,
        userId: prof.id,
        registered: true,
        petsCount: petsRows.filter((p) => p.user_id === prof.id).length,
        notes: invitesMap[emailKey]?.notes || 'Cortesia ativa',
        createdAt: invitesMap[emailKey]?.created_at || prof.created_at,
      })
    }
  }
  for (const inv of invitesRows) {
    const emailKey = inv.email.toLowerCase()
    if (!freeAccessMap.has(emailKey)) {
      const matchedProfile = profilesRows.find(
        (p) => (p.email || '').toLowerCase() === emailKey
      )
      freeAccessMap.set(emailKey, {
        email: inv.email,
        userId: matchedProfile?.id || null,
        registered: Boolean(matchedProfile),
        petsCount: matchedProfile
          ? petsRows.filter((p) => p.user_id === matchedProfile.id).length
          : 0,
        notes: inv.notes || '',
        createdAt: inv.created_at,
      })
    }
  }

  return {
    subscriptions,
    payments,
    tutors: profilesRows.map((p) => ({
      id: p.id,
      email: p.email,
      role: p.role,
      freeAccess: Boolean(p.free_access),
      whatsapp: p.whatsapp || '',
      petsCount: petsRows.filter((pet) => pet.user_id === p.id).length,
    })),
    freeAccessList: Array.from(freeAccessMap.values()),
    totalTutors: profilesRows.length,
    financeMigrationReady,
    freeAccessReady,
  }
}

export async function grantFreeAccessAdmin(email, notes = '') {
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) throw new Error('Informe um e-mail válido.')

  const { error: inviteError } = await supabase
    .from('free_access_emails')
    .upsert(
      {
        email: normalizedEmail,
        notes: notes.trim() || 'Cortesia PetSanny',
      },
      { onConflict: 'email' }
    )

  if (inviteError) throw inviteError

  const { data: matchedProfiles, error: findError } = await supabase
    .from('profiles')
    .select('id, email')
    .ilike('email', normalizedEmail)

  if (findError) throw findError

  for (const prof of matchedProfiles || []) {
    const { error: profErr } = await supabase
      .from('profiles')
      .update({ free_access: true })
      .eq('id', prof.id)
    if (profErr) throw profErr

    const { error: petsErr } = await supabase
      .from('pets')
      .update({
        plan_name: FREE_ACCESS_PLAN.name,
        plan_status: 'Ativo',
        plan_price: 0,
        next_renewal: '2099-12-31',
        plan_perks: FREE_ACCESS_PLAN.perks,
      })
      .eq('user_id', prof.id)
    if (petsErr) throw petsErr
  }
}

export async function revokeFreeAccessAdmin({ email, userId = null }) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  if (normalizedEmail) {
    const { error: delErr } = await supabase
      .from('free_access_emails')
      .delete()
      .ilike('email', normalizedEmail)
    if (delErr) throw delErr
  }

  let targetUserId = userId
  if (!targetUserId && normalizedEmail) {
    const { data: prof } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', normalizedEmail)
      .maybeSingle()
    targetUserId = prof?.id || null
  }

  if (targetUserId) {
    const { error: profErr } = await supabase
      .from('profiles')
      .update({ free_access: false })
      .eq('id', targetUserId)
    if (profErr) throw profErr

    const { error: petsErr } = await supabase
      .from('pets')
      .update({
        plan_name: SINGLE_PLAN.name,
        plan_status: 'Ativo',
        plan_price: SINGLE_PLAN.price,
        next_renewal: addDaysISO(30),
        plan_perks: SINGLE_PLAN.perks,
      })
      .eq('user_id', targetUserId)
      .eq('plan_name', FREE_ACCESS_PLAN.name)
    if (petsErr) throw petsErr
  }
}

export async function recordSubscriptionPaymentAdmin({
  petId,
  userId,
  planName,
  amount,
  method = 'Pix',
  paidAt,
  notes = '',
}) {
  const { data, error } = await supabase
    .from('subscription_payments')
    .insert({
      pet_id: petId,
      user_id: userId,
      plan_name: planName,
      amount,
      method,
      paid_at: paidAt,
      notes,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteSubscriptionPaymentAdmin(paymentId) {
  const { error } = await supabase
    .from('subscription_payments')
    .delete()
    .eq('id', paymentId)

  if (error) throw error
}

export async function updateTutorWhatsappAdmin(userId, whatsapp) {
  const { error } = await supabase
    .from('profiles')
    .update({ whatsapp: whatsapp.trim() })
    .eq('id', userId)

  if (error) throw error
}

export async function updateSubscriptionAdmin(petId, updates) {
  const payload = {}
  if (updates.planName !== undefined) {
    payload.plan_name = updates.planName
    const planPreset = SUBSCRIPTION_PLANS.find((p) => p.name === updates.planName)
    if (planPreset) {
      payload.plan_price = planPreset.price
      payload.plan_perks = planPreset.perks
    }
  }
  if (updates.planStatus !== undefined) payload.plan_status = updates.planStatus
  if (updates.planPrice !== undefined) payload.plan_price = updates.planPrice
  if (updates.nextRenewal !== undefined) payload.next_renewal = updates.nextRenewal

  const { data, error } = await supabase
    .from('pets')
    .update(payload)
    .eq('id', petId)
    .select()
    .single()

  if (error) throw error
  return data
}

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

async function createSignedUrlSafe(path, expiresIn = 3600) {
  if (!supabase || !path) return null
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(path, expiresIn)
  if (error) return null
  return data?.signedUrl || null
}

function mapPetRow(petRow, healthRows, expenseRows, docRows, avatarUrl) {
  const birthDate = petRow.birth_date || null
  return {
    id: petRow.id,
    name: petRow.name,
    species: petRow.species,
    breed: petRow.breed,
    birthDate,
    age: birthDate ? calculatePetAgeLabel(birthDate) : petRow.age,
    weight: petRow.weight,
    accentTheme: petRow.accent_theme || 'moss',
    avatarPath: petRow.avatar_path || null,
    avatarUrl: avatarUrl || null,
    subscription: {
      plan: petRow.plan_name,
      status: petRow.plan_status,
      price: Number(petRow.plan_price),
      nextRenewal: petRow.next_renewal,
      perks: Array.isArray(petRow.plan_perks) ? petRow.plan_perks : [],
    },
    healthRecords: healthRows
      .filter((h) => h.pet_id === petRow.id)
      .map((h) => ({
        id: h.id,
        title: h.title,
        type: h.type,
        date: h.date,
        status: h.status,
        notes: h.notes || '',
      })),
    expenses: expenseRows
      .filter((e) => e.pet_id === petRow.id)
      .map((e) => ({
        id: e.id,
        category: e.category,
        description: e.description,
        amount: Number(e.amount),
        date: e.date,
      })),
    documents: docRows
      .filter((d) => d.pet_id === petRow.id)
      .map((d) => ({
        id: d.id,
        name: d.name,
        category: d.category,
        date: d.date,
        size: d.size,
        mimeType: d.mime_type,
        storagePath: d.storage_path || null,
      })),
  }
}

export async function fetchUserPetsData(userId) {
  const [petsRes, healthRes, expensesRes, docsRes] = await Promise.all([
    supabase
      .from('pets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    supabase
      .from('health_records')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true }),
    supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false }),
    supabase
      .from('documents')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false }),
  ])

  const firstError =
    petsRes.error || healthRes.error || expensesRes.error || docsRes.error
  if (firstError) throw firstError

  const petsRows = petsRes.data || []
  const healthRows = healthRes.data || []
  const expenseRows = expensesRes.data || []
  const docRows = docsRes.data || []

  const avatarUrls = await Promise.all(
    petsRows.map((p) => createSignedUrlSafe(p.avatar_path))
  )

  return petsRows.map((petRow, idx) =>
    mapPetRow(petRow, healthRows, expenseRows, docRows, avatarUrls[idx])
  )
}

export async function createPetRecord(userId, input) {
  const basePayload = {
    user_id: userId,
    name: input.name,
    species: input.species,
    breed: input.breed,
    age: input.age,
    weight: input.weight,
    accent_theme: input.accentTheme || 'moss',
    plan_name: input.planName || SINGLE_PLAN.name,
    plan_status: 'Ativo',
    plan_price: input.planPrice ?? SINGLE_PLAN.price,
    next_renewal: input.nextRenewal,
    plan_perks: input.perks || SINGLE_PLAN.perks,
  }

  let res = await supabase
    .from('pets')
    .insert(
      input.birthDate
        ? { ...basePayload, birth_date: input.birthDate }
        : basePayload
    )
    .select()
    .single()

  // Fallback se a coluna birth_date ainda não foi criada no Supabase
  if (
    res.error &&
    input.birthDate &&
    String(res.error.message || '').toLowerCase().includes('birth_date')
  ) {
    res = await supabase.from('pets').insert(basePayload).select().single()
  }

  if (res.error) throw res.error
  return mapPetRow(res.data, [], [], [], null)
}

export async function updatePetDetailsDB(userId, petId, { age, weight, birthDate }) {
  const basePayload = { age, weight }
  const fullPayload =
    birthDate !== undefined ? { ...basePayload, birth_date: birthDate || null } : basePayload

  let res = await supabase
    .from('pets')
    .update(fullPayload)
    .eq('id', petId)
    .eq('user_id', userId)
    .select()
    .single()

  if (
    res.error &&
    birthDate !== undefined &&
    String(res.error.message || '').toLowerCase().includes('birth_date')
  ) {
    res = await supabase
      .from('pets')
      .update(basePayload)
      .eq('id', petId)
      .eq('user_id', userId)
      .select()
      .single()
  }

  if (res.error) throw res.error
  return res.data
}

export async function uploadPetAvatar(userId, petId, file) {
  const path = `${userId}/${petId}/avatar-${Date.now()}-${sanitizeFileName(file.name)}`
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, { upsert: true, contentType: file.type })

  if (uploadError) throw uploadError

  const { error: updateError } = await supabase
    .from('pets')
    .update({ avatar_path: path })
    .eq('id', petId)
    .eq('user_id', userId)

  if (updateError) throw updateError

  const avatarUrl = await createSignedUrlSafe(path)
  return { avatarPath: path, avatarUrl }
}

export async function removePetAvatar(userId, petId, avatarPath = null) {
  if (avatarPath) {
    await supabase.storage.from(BUCKET_NAME).remove([avatarPath])
  }

  const { error } = await supabase
    .from('pets')
    .update({ avatar_path: null })
    .eq('id', petId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function addHealthRecordDB(userId, petId, record) {
  const { data, error } = await supabase
    .from('health_records')
    .insert({
      user_id: userId,
      pet_id: petId,
      title: record.title,
      type: record.type,
      date: record.date,
      status: record.status,
      notes: record.notes || '',
    })
    .select()
    .single()

  if (error) throw error
  return {
    id: data.id,
    title: data.title,
    type: data.type,
    date: data.date,
    status: data.status,
    notes: data.notes || '',
  }
}

export async function toggleHealthStatusDB(userId, recordId, nextStatus) {
  const { error } = await supabase
    .from('health_records')
    .update({ status: nextStatus })
    .eq('id', recordId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function deleteHealthRecordDB(userId, recordId) {
  const { error } = await supabase
    .from('health_records')
    .delete()
    .eq('id', recordId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function addExpenseDB(userId, petId, expense) {
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      user_id: userId,
      pet_id: petId,
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
    })
    .select()
    .single()

  if (error) throw error
  return {
    id: data.id,
    category: data.category,
    description: data.description,
    amount: Number(data.amount),
    date: data.date,
  }
}

export async function deleteExpenseDB(userId, expenseId) {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function addDocumentDB(userId, petId, doc, file = null) {
  let storagePath = null

  if (file) {
    storagePath = `${userId}/${petId}/docs/${Date.now()}-${sanitizeFileName(file.name)}`
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, file, { contentType: file.type })

    if (uploadError) throw uploadError
  }

  const { data, error } = await supabase
    .from('documents')
    .insert({
      user_id: userId,
      pet_id: petId,
      name: doc.name,
      category: doc.category,
      date: doc.date,
      size: doc.size,
      mime_type: doc.mimeType,
      storage_path: storagePath,
    })
    .select()
    .single()

  if (error) throw error
  return {
    id: data.id,
    name: data.name,
    category: data.category,
    date: data.date,
    size: data.size,
    mimeType: data.mime_type,
    storagePath: data.storage_path || null,
  }
}

export async function getDocumentDownloadUrl(storagePath) {
  return createSignedUrlSafe(storagePath, 600)
}

export async function deleteDocumentDB(userId, doc) {
  if (doc.storagePath) {
    await supabase.storage.from(BUCKET_NAME).remove([doc.storagePath])
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', doc.id)
    .eq('user_id', userId)

  if (error) throw error
}

/**
 * Popula os 3 pets de exemplo (Thor, Luna e Pipoca) na conta Supabase do tutor.
 */
export async function seedDemoPetsForUser(userId) {
  const demoPets = createInitialPetsData()

  for (const pet of demoPets) {
    const createdPet = await createPetRecord(userId, {
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      age: pet.age,
      weight: pet.weight,
      accentTheme: pet.accentTheme,
      planName: pet.subscription.plan,
      planPrice: pet.subscription.price,
      nextRenewal: pet.subscription.nextRenewal,
      perks: pet.subscription.perks,
    })

    if (pet.healthRecords.length > 0) {
      const { error } = await supabase.from('health_records').insert(
        pet.healthRecords.map((h) => ({
          user_id: userId,
          pet_id: createdPet.id,
          title: h.title,
          type: h.type,
          date: h.date,
          status: h.status,
          notes: h.notes || '',
        }))
      )
      if (error) throw error
    }

    if (pet.expenses.length > 0) {
      const { error } = await supabase.from('expenses').insert(
        pet.expenses.map((e) => ({
          user_id: userId,
          pet_id: createdPet.id,
          category: e.category,
          description: e.description,
          amount: e.amount,
          date: e.date,
        }))
      )
      if (error) throw error
    }

    if (pet.documents.length > 0) {
      const { error } = await supabase.from('documents').insert(
        pet.documents.map((d) => ({
          user_id: userId,
          pet_id: createdPet.id,
          name: d.name,
          category: d.category,
          date: d.date,
          size: d.size,
          mime_type: d.mimeType,
          storage_path: null,
        }))
      )
      if (error) throw error
    }
  }

  return fetchUserPetsData(userId)
}
