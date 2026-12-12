import type { AuthResult, Session, StoredUser } from '../types/auth.ts'

const USERS_STORAGE_KEY = 'casa-lumbre-users'
const SESSION_STORAGE_KEY = 'casa-lumbre-session'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6

const textEncoder = new TextEncoder()

async function hashPassword(email: string, password: string) {
  const payload = textEncoder.encode(`${email}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', payload)

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function isStoredUser(value: unknown): value is StoredUser {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    typeof record.email === 'string' &&
    typeof record.passwordHash === 'string'
  )
}

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>

  return typeof record.userId === 'string' && typeof record.email === 'string'
}

function readJson(key: string) {
  const raw = localStorage.getItem(key)

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

function readUsers() {
  const parsed = readJson(USERS_STORAGE_KEY)

  if (!Array.isArray(parsed)) {
    return []
  }

  return parsed.filter(isStoredUser)
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

function writeSession(session: Session | null) {
  if (!session) {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    return
  }

  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function readValidSession() {
  const parsed = readJson(SESSION_STORAGE_KEY)

  if (!isSession(parsed)) {
    return null
  }

  const userExists = readUsers().some(
    (user) => user.id === parsed.userId && user.email === parsed.email,
  )

  if (!userExists) {
    writeSession(null)
    return null
  }

  return parsed
}

function validateCredentials(email: string, password: string): AuthResult | null {
  const normalizedEmail = email.trim().toLowerCase()

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, message: 'Ingresá un email válido' }
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
    }
  }

  return null
}

export async function createAccount(email: string, password: string): Promise<AuthResult> {
  const invalid = validateCredentials(email, password)

  if (invalid) {
    return invalid
  }

  const normalizedEmail = email.trim().toLowerCase()
  const users = readUsers()

  if (users.some((user) => user.email === normalizedEmail)) {
    return { ok: false, message: 'Ya existe una cuenta con ese email' }
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    passwordHash: await hashPassword(normalizedEmail, password),
  }

  writeUsers([...users, user])

  const session: Session = {
    userId: user.id,
    email: user.email,
  }

  writeSession(session)

  return { ok: true, session }
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const invalid = validateCredentials(email, password)

  if (invalid) {
    return invalid
  }

  const normalizedEmail = email.trim().toLowerCase()
  const user = readUsers().find((storedUser) => storedUser.email === normalizedEmail)
  const passwordHash = await hashPassword(normalizedEmail, password)

  if (!user || user.passwordHash !== passwordHash) {
    return { ok: false, message: 'Email o contraseña incorrectos' }
  }

  const session: Session = {
    userId: user.id,
    email: user.email,
  }

  writeSession(session)

  return { ok: true, session }
}

export function signOut() {
  writeSession(null)
}
