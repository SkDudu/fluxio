import { Badge } from "@/components/ui/badge"
import type { StatusSolicitacao } from "@/types"
import { STATUS_SOLICITACAO_LABEL, STATUS_SOLICITACAO_COLOR } from "@/lib/constants"

interface StatusBadgeProps {
  status: StatusSolicitacao
}

const statusToVariant = {
  ABERTA: "info" as const,
  AGUARDANDO_CLIENTE: "warning" as const,
  EM_ANALISE: "purple" as const,
  EM_EXECUCAO: "indigo" as const,
  CONCLUIDA: "success" as const,
  CANCELADA: "destructive" as const,
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge variant={statusToVariant[status]}>
      {STATUS_SOLICITACAO_LABEL[status]}
    </Badge>
  )
}

export function StatusIndicator({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    ATIVO: "bg-green-500",
    INATIVO: "bg-zinc-300 dark:bg-zinc-600",
    EM_ANDAMENTO: "bg-blue-500",
    CONCLUIDO: "bg-green-500",
    CANCELADO: "bg-red-500",
    PENDENTE: "bg-yellow-500",
    PAGA: "bg-green-500",
    ATRASADA: "bg-red-500",
    ENCERRADO: "bg-zinc-400",
  }

  return (
    <span className={`inline-block h-2 w-2 rounded-full ${colorMap[status] || "bg-zinc-400"}`} />
  )
}
