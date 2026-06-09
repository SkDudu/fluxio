"use client"

import { useRouter } from "next/navigation"
import {
  FileText,
  AlertCircle,
  GitBranch,
  Building2,
  ChevronRight,
  Clock,
  FolderOpen,
  DollarSign,
} from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { IndicatorCard } from "@/components/indicators-grid"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/lib/data-service"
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

function SolicitacoesRecentes({ router }: { router: ReturnType<typeof useRouter> }) {
  const { solicitacoes } = useData()
  const solicitacoesPendentes = solicitacoes.filter((s) =>
    STATUS_EM_ABERTO.includes(s.status)
  )

  return (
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
                <p className="font-semibold text-sm leading-snug">{s.titulo}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{s.cliente.nome}</p>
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
  )
}

function ProcessosAtivos({ router }: { router: ReturnType<typeof useRouter> }) {
  const { processos } = useData()
  const processosAtivos = processos.filter((p) => p.status === "EM_ANDAMENTO")

  return (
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
                <p className="font-semibold text-sm leading-snug">{p.nome}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{p.cliente.nome}</p>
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
  )
}

function MinhasSolicitacoesView({ router }: { router: ReturnType<typeof useRouter> }) {
  const { user } = useAuth()
  const { solicitacoes, documentos, processos } = useData()
  const minhasSolicitacoes = solicitacoes.filter(
    (s) => s.responsavel.id === user?.id
  )

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <IndicatorCard
          title="Minhas Solicitações"
          value={minhasSolicitacoes.length}
          icon={<FileText className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Pendentes"
          value={minhasSolicitacoes.filter((s) => STATUS_EM_ABERTO.includes(s.status)).length}
          trend="down"
          icon={<AlertCircle className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Documentos"
          value={documentos.length}
          icon={<FolderOpen className="h-5 w-5" />}
        />
        <IndicatorCard
          title="Processos"
          value={processos.filter((p) => p.status === "EM_ANDAMENTO").length}
          icon={<GitBranch className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Minhas Solicitações</CardTitle>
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
              {minhasSolicitacoes.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  onClick={() => router.push(`/solicitacoes/${s.id}`)}
                  className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                >
                  <div className="flex-1 space-y-1">
                    <p className="font-semibold text-sm leading-snug">{s.titulo}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{s.cliente.nome}</p>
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
              {minhasSolicitacoes.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-zinc-500">
                  Nenhuma solicitação atribuída a você.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Documentos Recentes</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-xs"
              onClick={() => router.push("/documentos")}
            >
              Ver todos
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {documentos.slice(0, 4).map((d) => (
                <div
                  key={d.id}
                  className="flex items-center gap-4 px-6 py-4"
                >
                  <div className="flex-1 space-y-1">
                    <p className="font-semibold text-sm leading-snug">{d.nome}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{d.cliente}</p>
                  </div>
                  <StatusBadge
                    status={
                      d.status === "RECEBIDO"
                        ? "EM_EXECUCAO"
                        : d.status === "APROVADO"
                        ? "CONCLUIDA"
                        : d.status === "REJEITADO"
                        ? "CANCELADA"
                        : "ABERTA"
                    }
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <ProcessosAtivos router={router} />
    </>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const { perfil, pode } = useAuth()
  const { solicitacoes, processos, clientes, documentos, contratos, cobrancas } = useData()
  const isOwnerOrManager = perfil === "OWNER" || perfil === "MANAGER"
  const isAccountant = perfil === "ACCOUNTANT"
  const isAnalyst = perfil === "ANALYST"
  const isViewer = perfil === "VIEWER"

  const solicitacoesPendentes = solicitacoes.filter((s) =>
    STATUS_EM_ABERTO.includes(s.status)
  )
  const processosAtivos = processos.filter((p) => p.status === "EM_ANDAMENTO")
  const clientesAtivos = clientes.filter((c) => c.status === "ATIVO")
  const receitaMensal = contratos
    .filter((c) => c.status === "ATIVO")
    .reduce((acc, c) => acc + c.valor, 0)
  const inadimplencia = cobrancas
    .filter((c) => c.status === "PENDENTE" || c.status === "ATRASADA")
    .reduce((acc, c) => acc + c.valor, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          isOwnerOrManager
            ? "Caixa de Entrada"
            : isAccountant || isAnalyst
            ? "Minhas Solicitações"
            : "Painel"
        }
        description="Centro operacional do escritório"
      />

      {isOwnerOrManager && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <IndicatorCard
              title="Solicitações em Aberto"
              value={solicitacoesPendentes.length}
              icon={<FileText className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Atrasadas"
              value={solicitacoes.filter((s) => s.status === "AGUARDANDO_CLIENTE" && s.prazo && new Date(s.prazo.data) < new Date()).length}
              trend="down"
              icon={<AlertCircle className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Processos Ativos"
              value={processosAtivos.length}
              icon={<GitBranch className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Clientes Ativos"
              value={clientesAtivos.length}
              icon={<Building2 className="h-5 w-5" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SolicitacoesRecentes router={router} />
            <ProcessosAtivos router={router} />
          </div>
        </>
      )}

      {(isAccountant || isAnalyst) && <MinhasSolicitacoesView router={router} />}

      {isViewer && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <IndicatorCard
              title="Solicitações"
              value={solicitacoes.length}
              icon={<FileText className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Processos"
              value={processos.length}
              icon={<GitBranch className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Clientes"
              value={clientes.length}
              icon={<Building2 className="h-5 w-5" />}
            />
            <IndicatorCard
              title="Financeiro"
              value={receitaMensal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              icon={<DollarSign className="h-5 w-5" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SolicitacoesRecentes router={router} />
            <ProcessosAtivos router={router} />
          </div>
        </>
      )}
    </div>
  )
}
