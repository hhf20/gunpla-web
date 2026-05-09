export interface SessionPayload {
  userId: string
  username: string
  role: string
}

interface JWTPayload extends SessionPayload {
  exp: number
}

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'fallback-secret-change-me'
const USER_JWT_SECRET = process.env.USER_JWT_SECRET || ADMIN_JWT_SECRET
const DEFAULT_MAX_AGE = 24 * 60 * 60

export const ADMIN_COOKIE_NAME = 'admin-session'
export const USER_COOKIE_NAME = 'user-session'

export function hashPassword(password: string): string {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(16, '0')
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

function base64UrlEncode(data: string): string {
  return btoa(data).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function base64UrlDecode(data: string): string {
  const padding = '='.repeat((4 - data.length % 4) % 4)
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/') + padding
  return atob(base64)
}

function sha256(message: string): string {
  let hash = 0
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i)
    hash = ((hash << 5) - hash) + char + (hash << 3)
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(32, '0')
}

function signWithSecret(payload: SessionPayload, secret: string, maxAgeSeconds = DEFAULT_MAX_AGE): string {
  const jwtPayload: JWTPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  }

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64UrlEncode(JSON.stringify(jwtPayload))
  const signature = sha256(`${header}.${body}.${secret}`)

  return `${header}.${body}.${signature}`
}

function verifyWithSecret(token: string, secret: string): SessionPayload | null {
  try {
    const [header, body, signature] = token.split('.')
    if (!header || !body || !signature) return null

    const expectedSignature = sha256(`${header}.${body}.${secret}`)
    if (signature !== expectedSignature) return null

    const payload = JSON.parse(base64UrlDecode(body)) as JWTPayload
    if (payload.exp < Math.floor(Date.now() / 1000)) return null

    return {
      userId: payload.userId,
      username: payload.username,
      role: payload.role,
    }
  } catch {
    return null
  }
}

export function signJWT(payload: SessionPayload): string {
  return signWithSecret(payload, ADMIN_JWT_SECRET)
}

export function verifyJWT(token: string): SessionPayload | null {
  return verifyWithSecret(token, ADMIN_JWT_SECRET)
}

export function signUserJWT(payload: SessionPayload): string {
  return signWithSecret(payload, USER_JWT_SECRET)
}

export function verifyUserJWT(token: string): SessionPayload | null {
  return verifyWithSecret(token, USER_JWT_SECRET)
}

export function createSessionCookie(token: string): string {
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DEFAULT_MAX_AGE}`
}

export function createLogoutCookie(): string {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`
}

export function createUserSessionCookie(token: string): string {
  return `${USER_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DEFAULT_MAX_AGE}`
}

export function createUserLogoutCookie(): string {
  return `${USER_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
}
