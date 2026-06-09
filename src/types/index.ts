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
  email?: string
  telefone?: string
}

export type StatusProspect = "NOVO" | "EM_NEGOCIACAO" | "AGUARDANDO_PAGAMENTO" | "CONVERTIDO" | "PERDIDO"

export type StatusProposta = "PENDENTE" | "ENVIADA" | "ACEITA" | "RECUSADA"

export interface Proposta {
  id: string
  valor: number
  descricao: string
  status: StatusProposta
  enviadaEm?: string
}

export interface Prospect {
  id: string
  nome: string
  email: string
  telefone?: string
  origem?: string
  observacoes?: string
  responsavel: MembroResumo
  status: StatusProspect
  proposta?: Proposta
  cobrancaValor?: number
  cobrancaStatus?: "PENDENTE" | "PAGA"
  createdAt: string
  convertidoEm?: string
  clienteId?: string
}

export type Perfil = "OWNER" | "MANAGER" | "ACCOUNTANT" | "ANALYST" | "VIEWER" | "CLIENT"

export interface Permissoes {
  clientes: {
    criar: boolean
    editar: boolean
    excluir: boolean
    visualizar: boolean
  }
  processos: {
    criar: boolean
    editar: boolean
    encerrar: boolean
    visualizar: boolean
  }
  solicitacoes: {
    criar: boolean
    editar: boolean
    atribuir: boolean
    concluir: boolean
    cancelar: boolean
    visualizar: boolean
    visualizarTodas: boolean
  }
  financeiro: {
    acessoTotal: boolean
    visualizar: boolean
  }
  equipe: {
    convidar: boolean
    remover: boolean
    alterarPermissoes: boolean
    visualizar: boolean
  }
  comercial: {
    visualizar: boolean
    criar: boolean
    editar: boolean
    excluir: boolean
    converter: boolean
  }
  documentos: {
    enviar: boolean
    aprovar: boolean
    rejeitar: boolean
    excluir: boolean
  }
  comunicacao: {
    responder: boolean
  }
  configuracoes: {
    acessoTotal: boolean
  }
}

export interface Membro {
  id: string
  nome: string
  email: string
  senha?: string
  cargo: string
  perfil: Perfil
  avatar?: string
  status: "ATIVO" | "INATIVO"
  solicitacoesAtribuidas: number
}

export interface Mensagem {
  id: string
  clienteId: string
  solicitacaoId?: string
  processoId?: string
  autor: { nome: string; avatar?: string; perfil: "EQUIPE" | "CLIENTE" | "SISTEMA" }
  texto: string
  tipo: "manual" | "sistema"
  criadaEm: string
  lida: boolean
  documentoId?: string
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
  recebidoEm?: string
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
