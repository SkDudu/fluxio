import type { Perfil, Permissoes } from "@/types"

export const PERMISSOES_POR_PERFIL: Record<Perfil, Permissoes> = {
  OWNER: {
    clientes: { criar: true, editar: true, excluir: true, visualizar: true },
    processos: { criar: true, editar: true, encerrar: true, visualizar: true },
    solicitacoes: { criar: true, editar: true, atribuir: true, concluir: true, cancelar: true, visualizar: true, visualizarTodas: true },
    financeiro: { acessoTotal: true, visualizar: true },
    equipe: { convidar: true, remover: true, alterarPermissoes: true, visualizar: true },
    comercial: { visualizar: true, criar: true, editar: true, excluir: true, converter: true },
    documentos: { enviar: true, aprovar: true, rejeitar: true, excluir: true },
    comunicacao: { responder: true },
    configuracoes: { acessoTotal: true },
  },
  MANAGER: {
    clientes: { criar: true, editar: true, excluir: false, visualizar: true },
    processos: { criar: true, editar: true, encerrar: true, visualizar: true },
    solicitacoes: { criar: true, editar: true, atribuir: true, concluir: true, cancelar: false, visualizar: true, visualizarTodas: true },
    financeiro: { acessoTotal: false, visualizar: true },
    equipe: { convidar: false, remover: false, alterarPermissoes: false, visualizar: true },
    comercial: { visualizar: true, criar: true, editar: true, excluir: true, converter: true },
    documentos: { enviar: true, aprovar: true, rejeitar: true, excluir: false },
    comunicacao: { responder: true },
    configuracoes: { acessoTotal: false },
  },
  ACCOUNTANT: {
    clientes: { criar: true, editar: true, excluir: true, visualizar: true },
    processos: { criar: true, editar: true, encerrar: false, visualizar: true },
    solicitacoes: { criar: true, editar: true, atribuir: false, concluir: true, cancelar: false, visualizar: true, visualizarTodas: false },
    financeiro: { acessoTotal: false, visualizar: true },
    equipe: { convidar: false, remover: false, alterarPermissoes: false, visualizar: false },
    comercial: { visualizar: true, criar: true, editar: true, excluir: false, converter: false },
    documentos: { enviar: true, aprovar: true, rejeitar: true, excluir: false },
    comunicacao: { responder: true },
    configuracoes: { acessoTotal: false },
  },
  ANALYST: {
    clientes: { criar: false, editar: false, excluir: false, visualizar: true },
    processos: { criar: false, editar: false, encerrar: false, visualizar: true },
    solicitacoes: { criar: false, editar: true, atribuir: false, concluir: true, cancelar: false, visualizar: true, visualizarTodas: false },
    financeiro: { acessoTotal: false, visualizar: false },
    equipe: { convidar: false, remover: false, alterarPermissoes: false, visualizar: false },
    comercial: { visualizar: false, criar: false, editar: false, excluir: false, converter: false },
    documentos: { enviar: true, aprovar: true, rejeitar: false, excluir: false },
    comunicacao: { responder: true },
    configuracoes: { acessoTotal: false },
  },
  VIEWER: {
    clientes: { criar: false, editar: false, excluir: false, visualizar: true },
    processos: { criar: false, editar: false, encerrar: false, visualizar: true },
    solicitacoes: { criar: false, editar: false, atribuir: false, concluir: false, cancelar: false, visualizar: true, visualizarTodas: true },
    financeiro: { acessoTotal: false, visualizar: true },
    equipe: { convidar: false, remover: false, alterarPermissoes: false, visualizar: true },
    comercial: { visualizar: false, criar: false, editar: false, excluir: false, converter: false },
    documentos: { enviar: false, aprovar: false, rejeitar: false, excluir: false },
    comunicacao: { responder: false },
    configuracoes: { acessoTotal: false },
  },
  CLIENT: {
    clientes: { criar: false, editar: false, excluir: false, visualizar: false },
    processos: { criar: false, editar: false, encerrar: false, visualizar: false },
    solicitacoes: { criar: false, editar: false, atribuir: false, concluir: false, cancelar: false, visualizar: true, visualizarTodas: false },
    financeiro: { acessoTotal: false, visualizar: true },
    equipe: { convidar: false, remover: false, alterarPermissoes: false, visualizar: false },
    comercial: { visualizar: false, criar: false, editar: false, excluir: false, converter: false },
    documentos: { enviar: true, aprovar: false, rejeitar: false, excluir: false },
    comunicacao: { responder: true },
    configuracoes: { acessoTotal: false },
  },
}

export const PERFIL_POR_CARGO: Record<string, Perfil> = {
  Contador: "OWNER",
  Socio: "OWNER",
  Gestor: "MANAGER",
  Supervisor: "MANAGER",
  "Analista Fiscal": "ACCOUNTANT",
  "Analista DP": "ANALYST",
  Auxiliar: "ANALYST",
  Estagiario: "VIEWER",
  Administrador: "OWNER",
}

export const PERFIL_LABEL: Record<Perfil, string> = {
  OWNER: "Proprietário",
  MANAGER: "Gestor",
  ACCOUNTANT: "Contador",
  ANALYST: "Analista",
  VIEWER: "Visualizador",
  CLIENT: "Cliente",
}

type PermissaoPath = {
  [K in keyof Permissoes]: keyof Permissoes[K]
}[keyof Permissoes]

type DotPath = `${keyof Permissoes}.${PermissaoPath extends infer P ? P : never}`

export function getPermissao(permissoes: Permissoes, path: string): boolean {
  const parts = path.split(".")
  if (parts.length !== 2) return false

  const [category, permission] = parts as [keyof Permissoes, string]
  const cat = permissoes[category]
  if (!cat) return false

  return (cat as Record<string, boolean>)[permission] ?? false
}
