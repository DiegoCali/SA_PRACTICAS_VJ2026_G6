import * as React from "react"
import type { User } from "@/types/cinema"
import { getProfile } from "@/services/api"

const TOKEN_KEY = "filmstars-token"
const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000"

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

function parseToken(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<Omit<User, "passwordHash"> | null>(
    () => {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) return null
      const payload = parseToken(token)
      if (payload) {
        return { id: payload.id.toString(), name: payload.nombre, email: payload.email || '', rol: payload.rol }
      }
      return null
    }
  )

  React.useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return
    getProfile(token)
      .then((profile) => {
        setUser({ id: profile.id.toString(), name: profile.nombre, email: profile.email, rol: profile.rol })
      })
      .catch(() => {
        const payload = parseToken(token)
        if (payload) {
          setUser({ id: payload.id.toString(), name: payload.nombre, email: payload.email || '', rol: payload.rol })
        }
      })
  }, [])

  const login = React.useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, contrasena: password }),
        })

        if (!response.ok) {
          const err = await response.json()
          return { ok: false, error: err.message || "Correo o contraseña incorrectos." }
        }

        const data = await response.json()
        const token = data.access_token
        localStorage.setItem(TOKEN_KEY, token)

        const payload = parseToken(token)
        setUser({ id: payload.id.toString(), name: payload.nombre, email, rol: payload.rol })

        return { ok: true }
      } catch (error) {
        return { ok: false, error: "Error de conexión con el servidor." }
      }
    },
    []
  )

  const register = React.useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre: name, email, contrasena: password }),
        })

        if (!response.ok) {
          const err = await response.json()
          let errorMsg = "Error al registrar."
          if (Array.isArray(err.message)) errorMsg = err.message.join(", ")
          else if (err.message) errorMsg = err.message
          return { ok: false, error: errorMsg }
        }

        // Automatically log in the user after successful registration
        return await login(email, password)
      } catch (error) {
        return { ok: false, error: "Error de conexión con el servidor." }
      }
    },
    [login]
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
      try {
        const token = localStorage.getItem(TOKEN_KEY)
        const response = await fetch(`${API_URL}/auth/profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            nombre: data.name,
            email: data.email,
            contrasena: data.password,
            contrasenaActual: data.currentPassword
          }),
        })

        if (!response.ok) {
          const err = await response.json()
          let errorMsg = "Error al actualizar perfil."
          if (Array.isArray(err.message)) errorMsg = err.message.join(", ")
          else if (err.message) errorMsg = err.message
          return { ok: false, error: errorMsg }
        }

        const resData = await response.json()
        if (resData.access_token) {
           localStorage.setItem(TOKEN_KEY, resData.access_token)
           const payload = parseToken(resData.access_token)
           setUser({ id: payload.id.toString(), name: payload.nombre, email: payload.email || data.email || '', rol: payload.rol })
        }

        return { ok: true }
      } catch (error) {
        return { ok: false, error: "Error de conexión con el servidor." }
      }
    },
    []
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
