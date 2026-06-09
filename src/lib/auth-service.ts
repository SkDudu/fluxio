import type { Membro, Perfil } from "@/types"

export interface AuthUser {
  id: string
  nome: string
  email: string
  cargo: string
  perfil: Perfil
  avatar?: string
}

const USERS_KEY = "fluxio_users"

export function getUsers(): Membro[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(USERS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as Membro[]
    } catch {
      return []
    }
  }
  return []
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
    perfil: user.perfil,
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
    perfil: "OWNER",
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
    perfil: newUser.perfil,
  }

  localStorage.setItem("fluxio_user", JSON.stringify(authUser))
  return authUser
}

export function getSession(): AuthUser | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem("fluxio_user")
  if (!stored) return null
  try {
    const user = JSON.parse(stored) as AuthUser
    if (!user.perfil) {
      localStorage.removeItem("fluxio_user")
      return null
    }
    return user
  } catch {
    return null
  }
}

export function logout() {
  localStorage.removeItem("fluxio_user")
}

export function cadastrarCliente(dados: {
  id: string
  nome: string
  email: string
  senha: string
}): AuthUser {
  const users = getUsers()

  const newUser: Membro = {
    id: dados.id,
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    cargo: "Cliente",
    perfil: "CLIENT",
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
    perfil: newUser.perfil,
  }

  return authUser
}

export function adicionarMembro(dados: {
  nome: string
  email: string
  senha: string
  cargo: string
  perfil: Perfil
}): Membro {
  const users = getUsers()

  const newMember: Membro = {
    id: `m${Date.now()}`,
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    cargo: dados.cargo,
    perfil: dados.perfil,
    status: "ATIVO",
    solicitacoesAtribuidas: 0,
  }

  users.push(newMember)
  saveUsers(users)
  return newMember
}

export function atualizarMembro(id: string, dados: Partial<Pick<Membro, "nome" | "email" | "cargo" | "perfil" | "status">>) {
  const users = getUsers()
  const idx = users.findIndex((u) => u.id === id)
  if (idx === -1) return null

  users[idx] = { ...users[idx], ...dados }
  saveUsers(users)
  return users[idx]
}

export function clearAllUsers() {
  if (typeof window === "undefined") return
  localStorage.removeItem(USERS_KEY)
  localStorage.removeItem("fluxio_user")
}

export function removerUsuario(id: string) {
  const users = getUsers()
  const filtered = users.filter((u) => u.id !== id)
  saveUsers(filtered)
}
