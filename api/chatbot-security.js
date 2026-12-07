import { createHash, randomUUID } from 'node:crypto'

export const MAX_BODY_BYTES = 32 * 1024
export const ALLOWED_REQUEST_TYPES = new Set(['question', 'quote', 'complaint', 'human', 'training'])

const REQUEST_LABELS = {
  question: 'Consulta',
  quote: 'Cotización',
  complaint: 'Queja o reclamo',
  human: 'Asesor humano',
  training: 'Capacitación',
}

const REQUEST_PRIORITIES = {
  question: 'NORMAL',
  quote: 'HIGH',
  complaint: 'HIGH',
  human: 'HIGH',
  training: 'NORMAL',
}

const ALLOWED_KEYS = new Set([
  'turnstileToken', 'sessionId', 'message', 'requestType', 'name', 'company', 'city',
  'address', 'phone', 'email', 'product', 'quantity', 'reason', 'sector', 'attendees',
  'trainingTopic', 'preferredDate', 'preferredTime', 'orderNumber', 'operationSize',
  'usageFrequency', 'page', 'requestId', 'source',
  'submittedAt', 'requestLabel', 'priority', 'handoff', 'recommendedChannel',
  'conversationText', 'fallbackMessages', 'allowWhatsappButton', 'confirmed', 'quoteItems',
])

const FIELD_LIMITS = {
  message: 4000,
  sessionId: 128,
  name: 120,
  company: 160,
  city: 100,
  address: 240,
  phone: 40,
  email: 254,
  product: 2000,
  quantity: 2000,
  reason: 2000,
  sector: 120,
  attendees: 40,
  trainingTopic: 500,
  preferredDate: 80,
  preferredTime: 80,
  orderNumber: 100,
  operationSize: 120,
  usageFrequency: 120,
  turnstileToken: 4096,
}

const CLIENT_REQUEST_ID_PATTERN = /^NAV-(?:COT|QUE|CAP|SOL)-\d{8}-[A-Z0-9]{8}$/

const asText = (value, limit) => {
  if (value == null) return ''
  if (typeof value !== 'string') throw new TypeError('Invalid field type')
  const text = value.trim()
  if (text.length > limit) throw new RangeError('Field is too long')
  return text
}

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const escapeSpreadsheetFormula = (value) => {
  const text = String(value ?? '')
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
}

export function validateAndNormalizeRequestBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new TypeError('Body must be an object')

  const unknownKeys = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key))
  if (unknownKeys.length) throw new TypeError('Unknown fields are not allowed')

  const requestType = asText(body.requestType || 'question', 20)
  if (!ALLOWED_REQUEST_TYPES.has(requestType)) throw new TypeError('Invalid request type')

  for (const field of ['requestId', 'source', 'submittedAt', 'requestLabel', 'priority', 'recommendedChannel', 'conversationText']) {
    if (body[field] != null && typeof body[field] !== 'string') throw new TypeError('Invalid authority field type')
  }
  for (const field of ['handoff', 'allowWhatsappButton', 'confirmed']) {
    if (body[field] != null && typeof body[field] !== 'boolean') throw new TypeError('Invalid boolean field type')
  }
  for (const [field, allowedNestedKeys] of [['page', ['url', 'path', 'userAgent']], ['fallbackMessages', ['whatsapp']]]) {
    const value = body[field]
    if (value == null) continue
    if (typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Invalid nested field')
    if (Object.keys(value).some((key) => !allowedNestedKeys.includes(key))) throw new TypeError('Unknown nested field')
    for (const nestedValue of Object.values(value)) asText(nestedValue, 1000)
  }

  const quoteItems = body.quoteItems ?? []
  if (!Array.isArray(quoteItems) || quoteItems.length > 20) throw new TypeError('Invalid quote items')
  const normalized = {
    requestType,
    confirmed: body.confirmed === true,
    quoteItems: quoteItems.map((item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new TypeError('Invalid quote item')
      if (Object.keys(item).some((key) => !['name', 'presentation', 'quantity'].includes(key))) throw new TypeError('Unknown quote item field')
      return {
        name: asText(item.name, 180),
        presentation: asText(item.presentation, 80),
        quantity: asText(item.quantity, 80),
      }
    }),
  }
  for (const [field, limit] of Object.entries(FIELD_LIMITS)) {
    normalized[field] = asText(body[field], limit)
  }
  if (!normalized.message) throw new TypeError('Message is required')

  if (body.requestId != null) {
    const requestId = asText(body.requestId, 64).toUpperCase()
    if (!CLIENT_REQUEST_ID_PATTERN.test(requestId)) throw new TypeError('Invalid request ID')
    normalized.requestId = requestId
  }

  return normalized
}

export function buildTrustedMakePayload(normalized) {
  const submittedAt = new Date().toISOString()
  // The client ID is only an idempotency key. It is strictly validated and
  // never grants authority. Keeping it stable lets Make reject retry duplicates.
  const requestId = normalized.requestId || `NAV-${normalized.requestType.toUpperCase()}-${randomUUID()}`
  const userFields = {
    name: normalized.name,
    company: normalized.company,
    city: normalized.city,
    address: normalized.address,
    phone: normalized.phone,
    email: normalized.email,
    product: normalized.product,
    quantity: normalized.quantity,
    reason: normalized.reason,
    sector: normalized.sector,
    attendees: normalized.attendees,
    trainingTopic: normalized.trainingTopic,
    preferredDate: normalized.preferredDate,
    preferredTime: normalized.preferredTime,
    orderNumber: normalized.orderNumber,
    operationSize: normalized.operationSize,
    usageFrequency: normalized.usageFrequency,
  }

  const textFields = {
    message: normalized.message,
    ...userFields,
    quoteItems: JSON.stringify(normalized.quoteItems || []),
  }

  return {
    source: 'productos-naval-chatbot',
    submittedAt,
    requestId,
    requestType: normalized.requestType,
    requestLabel: REQUEST_LABELS[normalized.requestType],
    priority: REQUEST_PRIORITIES[normalized.requestType],
    handoff: normalized.requestType === 'human',
    recommendedChannel: 'crm',
    message: normalized.message,
    sessionId: normalized.sessionId,
    confirmed: normalized.confirmed === true,
    quoteItems: normalized.quoteItems || [],
    ...userFields,
    // Make must use these projections for email/HTML and spreadsheet sinks.
    safeHtml: Object.fromEntries(Object.entries(textFields).map(([key, value]) => [key, escapeHtml(value)])),
    safeSheet: Object.fromEntries(Object.entries(textFields).map(([key, value]) => [key, escapeSpreadsheetFormula(value)])),
  }
}

export function requestFingerprint(normalized) {
  const materialFields = Object.fromEntries(
    Object.entries(normalized)
      .filter(([key]) => key !== 'turnstileToken')
      .sort(([left], [right]) => left.localeCompare(right)),
  )
  return createHash('sha256')
    .update(JSON.stringify(materialFields))
    .digest('hex')
}

export async function verifyTurnstileToken({ token, secret, remoteIp, expectedHostname }) {
  if (!secret || !token) return false
  const form = new URLSearchParams({ secret, response: token })
  if (remoteIp) form.set('remoteip', remoteIp)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  let turnstileResponse
  try {
    turnstileResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeout)
  }
  if (!turnstileResponse.ok) return false
  const result = await turnstileResponse.json().catch(() => ({}))
  if (!result.success) return false
  if (expectedHostname && result.hostname !== expectedHostname) return false
  return result.action === 'naval_chatbot'
}
