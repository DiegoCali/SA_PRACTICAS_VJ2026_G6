import * as React from "react"
import type { User } from "@/types/cinema"

const USERS_KEY = "filmstars-users"
const TOKEN_KEY = "filmstars-token"

interface AuthContextState {
  user: Omit<User, "passwordHash"> | null
  isAuthenticated: boolean
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  updateProfile: (data: {
    name?: string
    email?: string
    password?: string
    currentPassword?: string
  }) => Promise<{ ok: boolean; error?: string }>
}

const AuthContext = React.createContext<AuthContextState | undefined>(undefined)

function hashPassword(password: string): string {
  // Simple deterministic hash for mock purposes
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i)
    hash |= 0
  }
  return hash.toString(36)
}

function createToken(user: Omit<User, "passwordHash">): string {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    iat: Date.now(),
  }
  return btoa(JSON.stringify(payload))
}

function parseToken(token: string): Omit<User, "passwordHash"> | null {
  try {
    const payload = JSON.parse(atob(token))
    return { id: payload.id, name: payload.name, email: payload.email }
  } catch {
    return null
  }
}

function loadUsers(): User[] {
  try {
    const stored = localStorage.getItem(USERS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<Omit<User, "passwordHash"> | null>(
    () => {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) return null
      return parseToken(token)
    }
  )

  const login = React.useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const users = loadUsers()
      const found = users.find(
        (u) =>
          u.email.toLowerCase() === email.toLowerCase() &&
          u.passwordHash === hashPassword(password)
      )
      if (!found) {
        return { ok: false, error: "Correo o contraseña incorrectos." }
      }
      const publicUser = { id: found.id, name: found.name, email: found.email }
      const token = createToken(publicUser)
      localStorage.setItem(TOKEN_KEY, token)
      setUser(publicUser)
      return { ok: true }
    },
    []
  )

  const register = React.useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const users = loadUsers()
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { ok: false, error: "Este correo ya está registrado." }
      }
      const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
        passwordHash: hashPassword(password),
      }
      saveUsers([...users, newUser])
      const publicUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      }
      const token = createToken(publicUser)
      localStorage.setItem(TOKEN_KEY, token)
      setUser(publicUser)
      return { ok: true }
    },
    []
  )

  const logout = React.useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const updateProfile = React.useCallback(
    async (data: {
      name?: string
      email?: string
      password?: string
      currentPassword?: string
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!user) return { ok: false, error: "No autenticado." }
      const users = loadUsers()
      const idx = users.findIndex((u) => u.id === user.id)
      if (idx === -1) return { ok: false, error: "Usuario no encontrado." }

      const current = users[idx]

      // Validate current password if changing password
      if (data.password) {
        if (!data.currentPassword) {
          return { ok: false, error: "Debes ingresar tu contraseña actual." }
        }
        if (current.passwordHash !== hashPassword(data.currentPassword)) {
          return { ok: false, error: "La contraseña actual es incorrecta." }
        }
      }

      // Check email uniqueness
      if (
        data.email &&
        data.email.toLowerCase() !== current.email.toLowerCase()
      ) {
        if (
          users.some(
            (u, i) =>
              i !== idx && u.email.toLowerCase() === data.email!.toLowerCase()
          )
        ) {
          return { ok: false, error: "Ese correo ya está en uso." }
        }
      }

      const updated: User = {
        ...current,
        name: data.name ?? current.name,
        email: data.email ?? current.email,
        passwordHash: data.password
          ? hashPassword(data.password)
          : current.passwordHash,
      }
      users[idx] = updated
      saveUsers(users)

      const publicUser = {
        id: updated.id,
        name: updated.name,
        email: updated.email,
      }
      const token = createToken(publicUser)
      localStorage.setItem(TOKEN_KEY, token)
      setUser(publicUser)
      return { ok: true }
    },
    [user]
  )

  const value = React.useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, login, register, logout, updateProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
