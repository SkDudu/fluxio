"use client"

import { useRouter } from "next/navigation"
import {
  FileText,
  AlertCircle,
  GitBranch,
  Building2,
  ChevronRight,
  Clock,
} from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { IndicatorCard } from "@/components/indicators-grid"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { solicitacoesMock, processosMock } from "@/lib/mock-data"
import type { StatusSolicitacao } from "@/types"

const STATUS_EM_ABERTO: StatusSolicitacao[] = [
  "ABERTA",
  "AGUARDANDO_CLIENTE",
  "EM_ANALISE",
  "EM_EXECUCAO",
]

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T23:59:59").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export default function DashboardPage() {
  const router = useRouter()

  const solicitacoesPendentes = solicitacoesMock.filter((s) =>
    STATUS_EM_ABERTO.includes(s.status)
  )

  const processosAtivos = processosMock.filter(
    (p) => p.status === "EM_ANDAMENTO"
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Caixa de Entrada"
        description="Centro operacional do escritório"
      />

      {/* Indicadores */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <IndicatorCard
          title="Solicitações do Dia"
          value={12}
          icon={<FileText className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Atrasadas"
          value={3}
          trend="down"
          icon={<AlertCircle className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Processos Ativos"
          value={2}
          icon={<GitBranch className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Clientes Ativos"
          value={4}
          icon={<Building2 className="h-5 w-5" />}
        />
      </div>

      {/* Solicitações Recentes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Solicitações Recentes</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-xs"
            onClick={() => router.push("/solicitacoes")}
          >
            Ver todas
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {solicitacoesPendentes.slice(0, 5).map((s) => (
              <button
                key={s.id}
                onClick={() => router.push(`/solicitacoes/${s.id}`)}
                className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              >
                <div className="flex-1 space-y-1">
                  <p className="font-semibold text-sm leading-snug">
                    {s.titulo}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {s.cliente.nome}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {s.prazo && (
                    <div className="hidden items-center gap-1 text-xs text-zinc-500 sm:flex">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatDate(s.prazo.data)}</span>
                    </div>
                  )}
                  <StatusBadge status={s.status} />
                </div>
              </button>
            ))}
            {solicitacoesPendentes.length === 0 && (
              <div className="px-6 py-8 text-center text-sm text-zinc-500">
                Nenhuma solicitação pendente.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Processos Ativos */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Processos Ativos</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-xs"
            onClick={() => router.push("/processos")}
          >
            Ver todos
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {processosAtivos.map((p) => (
              <button
                key={p.id}
                onClick={() => router.push(`/processos/${p.id}`)}
                className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              >
                <div className="flex-1 space-y-1">
                  <p className="font-semibold text-sm leading-snug">
                    {p.nome}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {p.cliente.nome}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                      <div
                        className="h-full rounded-full bg-zinc-900 dark:bg-zinc-50"
                        style={{ width: `${p.progresso}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      {p.progresso}%
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </div>
              </button>
            ))}
            {processosAtivos.length === 0 && (
              <div className="px-6 py-8 text-center text-sm text-zinc-500">
                Nenhum processo ativo no momento.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
