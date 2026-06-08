// === Value Objects ===

export type StatusSolicitacao =
  | "ABERTA"
  | "AGUARDANDO_CLIENTE"
  | "EM_ANALISE"
  | "EM_EXECUCAO"
  | "CONCLUIDA"
  | "CANCELADA"

export interface Prazo {
  data: string
  hora: string
  timezone: string
}

// === Entidades ===

export interface Solicitacao {
  id: string
  titulo: string
  cliente: ClienteResumo
  processo?: ProcessoResumo
  responsavel: MembroResumo
  status: StatusSolicitacao
  prazo?: Prazo
  criadaEm: string
  concluidaEm?: string
}

export interface Processo {
  id: string
  nome: string
  cliente: ClienteResumo
  responsavel: MembroResumo
  status: "EM_ANDAMENTO" | "CONCLUIDO" | "CANCELADO"
  progresso: number
  solicitacoes: SolicitacaoResumo[]
}

export interface Cliente {
  id: string
  nome: string
  responsavel: MembroResumo
  status: "ATIVO" | "INATIVO"
  qtdSolicitacoes: number
  createdAt: string
}

export interface Membro {
  id: string
  nome: string
  email: string
  senha?: string
  cargo: string
  avatar?: string
  status: "ATIVO" | "INATIVO"
  solicitacoesAtribuidas: number
}

export interface Mensagem {
  id: string
  solicitacaoId: string
  autor: { nome: string; avatar?: string }
  texto: string
  criadaEm: string
  lida: boolean
}

export interface Documento {
  id: string
  nome: string
  tipo: string
  cliente: string
  processo?: string
  solicitacao?: string
  categoria: string
  enviadoEm: string
  status: "SOLICITADO" | "RECEBIDO" | "APROVADO" | "REJEITADO"
}

export interface Contrato {
  id: string
  cliente: string
  valor: number
  vigencia: string
  status: "ATIVO" | "ENCERRADO"
}

export interface Cobranca {
  id: string
  cliente: string
  valor: number
  vencimento: string
  status: "PENDENTE" | "PAGA" | "ATRASADA"
}

// === Resumos ===

export type ClienteResumo = { id: string; nome: string }
export type ProcessoResumo = { id: string; nome: string }
export type MembroResumo = { id: string; nome: string; avatar?: string }
export type SolicitacaoResumo = { id: string; titulo: string; status: StatusSolicitacao }
