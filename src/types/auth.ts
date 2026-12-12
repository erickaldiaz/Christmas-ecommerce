export type Session = {
  userId: string
  email: string
}

export type StoredUser = {
  id: string
  email: string
  passwordHash: string
}

export type AuthSuccess = {
  ok: true
  session: Session
}

export type AuthFailure = {
  ok: false
  message: string
}

export type AuthResult = AuthSuccess | AuthFailure
