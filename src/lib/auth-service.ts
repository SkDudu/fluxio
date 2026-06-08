import { membrosMock } from "./mock-data"
import type { Membro } from "@/types"

export interface AuthUser {
  id: string
  nome: string
  email: string
  cargo: string
  avatar?: string
}

const USERS_KEY = "fluxio_users"

function getUsers(): Membro[] {
  const stored = localStorage.getItem(USERS_KEY)
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Membro[]
      return parsed
    } catch {
      return [...membrosMock]
    }
  }
  const initial = [...membrosMock]
  localStorage.setItem(USERS_KEY, JSON.stringify(initial))
  return initial
}

function saveUsers(users: Membro[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function login(email: string, senha: string): AuthUser | null {
  const users = getUsers()
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
  )
  if (!user) return null

  const authUser: AuthUser = {
    id: user.id,
    nome: user.nome,
    email: user.email,
    cargo: user.cargo,
    avatar: user.avatar,
  }

  localStorage.setItem("fluxio_user", JSON.stringify(authUser))
  return authUser
}

export function cadastrar(dados: {
  escritorio: string
  responsavel: string
  email: string
  senha: string
}): AuthUser {
  const users = getUsers()

  const newUser: Membro = {
    id: `m${Date.now()}`,
    nome: dados.responsavel,
    email: dados.email,
    senha: dados.senha,
    cargo: "Administrador",
    status: "ATIVO",
    solicitacoesAtribuidas: 0,
  }

  users.push(newUser)
  saveUsers(users)

  const authUser: AuthUser = {
    id: newUser.id,
    nome: newUser.nome,
    email: newUser.email,
    cargo: newUser.cargo,
  }

  localStorage.setItem("fluxio_user", JSON.stringify(authUser))
  return authUser
}

export function getSession(): AuthUser | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem("fluxio_user")
  if (!stored) return null
  try {
    return JSON.parse(stored) as AuthUser
  } catch {
    return null
  }
}

export function logout() {
  localStorage.removeItem("fluxio_user")
}
