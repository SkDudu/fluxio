"use client"

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react"
import { login as authLogin, logout as authLogout, getSession, cadastrar as authCadastrar, type AuthUser } from "@/lib/auth-service"
import { PERMISSOES_POR_PERFIL, getPermissao } from "@/lib/permissions"
import type { Perfil, Permissoes } from "@/types"

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  perfil: Perfil | null
  permissoes: Permissoes | null
  login: (email: string, senha: string) => boolean
  cadastrar: (dados: { escritorio: string; responsavel: string; email: string; senha: string }) => AuthUser
  logout: () => void
  pode: (path: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function computePermissoes(user: AuthUser | null): Permissoes | null {
  if (!user) return null
  return PERMISSOES_POR_PERFIL[user.perfil] ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const session = getSession()
    if (session) setUser(session)
    setIsLoading(false)
  }, [])

  const permissoes = useMemo(() => computePermissoes(user), [user])
  const perfil = user?.perfil ?? null

  const pode = useCallback(
    (path: string): boolean => {
      if (!permissoes) return false
      return getPermissao(permissoes, path)
    },
    [permissoes]
  )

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
    <AuthContext.Provider value={{ user, isLoading, perfil, permissoes, login, cadastrar, logout, pode }}>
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
