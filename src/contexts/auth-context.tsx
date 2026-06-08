"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { login as authLogin, logout as authLogout, getSession, cadastrar as authCadastrar, type AuthUser } from "@/lib/auth-service"

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  login: (email: string, senha: string) => boolean
  cadastrar: (dados: { escritorio: string; responsavel: string; email: string; senha: string }) => AuthUser
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const session = getSession()
    if (session) setUser(session)
    setIsLoading(false)
  }, [])

  const login = useCallback((email: string, senha: string): boolean => {
    const authUser = authLogin(email, senha)
    if (authUser) {
      setUser(authUser)
      return true
    }
    return false
  }, [])

  const cadastrar = useCallback((dados: { escritorio: string; responsavel: string; email: string; senha: string }): AuthUser => {
    const authUser = authCadastrar(dados)
    setUser(authUser)
    return authUser
  }, [])

  const logout = useCallback(() => {
    authLogout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, cadastrar, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider")
  }
  return context
}
