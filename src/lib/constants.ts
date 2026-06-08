import type { StatusSolicitacao } from "@/types"

export const STATUS_SOLICITACAO_LABEL: Record<StatusSolicitacao, string> = {
  ABERTA: "Aberta",
  AGUARDANDO_CLIENTE: "Aguardando Cliente",
  EM_ANALISE: "Em Análise",
  EM_EXECUCAO: "Em Execução",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
}

export const STATUS_SOLICITACAO_COLOR: Record<StatusSolicitacao, string> = {
  ABERTA: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  AGUARDANDO_CLIENTE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  EM_ANALISE: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  EM_EXECUCAO: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  CONCLUIDA: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  CANCELADA: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
}

export const NAV_ITEMS = [
  { label: "Caixa de Entrada", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Solicitações", href: "/solicitacoes", icon: "FileText" },
  { label: "Processos", href: "/processos", icon: "GitBranch" },
  { label: "Clientes", href: "/clientes", icon: "Building2" },
  { label: "Documentos", href: "/documentos", icon: "FolderOpen" },
  { label: "Financeiro", href: "/financeiro", icon: "DollarSign" },
  { label: "Equipe", href: "/equipe", icon: "Users" },
  { label: "Configurações", href: "/configuracoes", icon: "Settings" },
] as const
