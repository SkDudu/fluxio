"use client"

import { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, CheckCircle, Trash2 } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { StatusIndicator, StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/lib/data-service"
import { removeProcesso } from "@/lib/data-store"
import type { Processo } from "@/types"

const statusLabel: Record<Processo["status"], string> = {
  EM_ANDAMENTO: "Em Andamento",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
}

const timelineSteps = [
  { key: "criado", label: "Processo Criado" },
  { key: "solicitacoes", label: "Solicitações em Andamento" },
  { key: "documentos", label: "Documentação Reunida" },
  { key: "revisao", label: "Revisão Final" },
  { key: "concluido", label: "Processo Concluído" },
]

function getTimelineStatus(processo: Processo, stepKey: string) {
  if (processo.status === "CANCELADO") return "cancelled"
  if (stepKey === "concluido") return processo.status === "CONCLUIDO" ? "completed" : "pending"
  if (stepKey === "criado") return "completed"
  if (stepKey === "solicitacoes") return processo.progresso > 0 ? "completed" : "pending"
  if (stepKey === "documentos") return processo.progresso >= 60 ? "completed" : "pending"
  if (stepKey === "revisao") return processo.progresso >= 80 ? "completed" : "pending"
  return "pending"
}

export default function ProcessoDetalhesPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { processos, solicitacoes } = useData()

  const processo = useMemo(
    () => processos.find((p) => p.id === id),
    [id]
  )

  const solicitacoesDoProcesso = useMemo(
    () =>
      solicitacoes.filter((s) => s.processo?.id === id),
    [id]
  )

  if (!processo) {
    return (
      <div className="space-y-6">
        <Link
          href="/processos"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Processos
        </Link>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Processo não encontrado
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              O processo que você está procurando não existe ou foi removido.
            </p>
            <Link href="/processos" className="mt-6">
              <Button>Voltar para Processos</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link
        href="/processos"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Processos
      </Link>

      <PageHeader
        title={processo.nome}
        actions={
          <div className="flex items-center gap-2">
            {processo.status === "EM_ANDAMENTO" && (
              <Button>
                <CheckCircle className="mr-2 h-4 w-4" />
                Concluir Processo
              </Button>
            )}
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              onClick={() => {
                if (confirm("Tem certeza que deseja remover este processo? As solicitações vinculadas também serão removidas.")) {
                  removeProcesso(id)
                  router.push("/processos")
                }
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remover
            </Button>
          </div>
        }
      />

      {/* Info Card */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informações do Processo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Cliente</span>
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {processo.cliente.nome}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Responsável</span>
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {processo.responsavel.nome}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Status</span>
              <div className="flex items-center gap-2">
                <StatusIndicator status={processo.status} />
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {statusLabel[processo.status]}
                </span>
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">Progresso</span>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {processo.progresso}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    processo.progresso === 100
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{ width: `${processo.progresso}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timeline Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Linha do Tempo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative pl-8 space-y-0">
              {timelineSteps.map((step, index) => {
                const status = getTimelineStatus(processo, step.key)
                const isLast = index === timelineSteps.length - 1

                return (
                  <div key={step.key} className="relative pb-8 last:pb-0">
                    {/* Vertical line */}
                    {!isLast && (
                      <div
                        className={`absolute left-[11px] top-4 w-0.5 h-full -translate-x-1/2 ${
                          status === "completed"
                            ? "bg-green-400"
                            : status === "cancelled"
                              ? "bg-red-300"
                              : "bg-zinc-200 dark:bg-zinc-700"
                        }`}
                      />
                    )}

                    {/* Circle */}
                    <div className="absolute left-0 top-0">
                      <div
                        className={`h-[22px] w-[22px] rounded-full border-2 flex items-center justify-center ${
                          status === "completed"
                            ? "border-green-500 bg-green-500"
                            : status === "cancelled"
                              ? "border-red-400 bg-red-400"
                              : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900"
                        }`}
                      >
                        {status === "completed" && (
                          <CheckCircle className="h-3 w-3 text-white" />
                        )}
                        {status === "cancelled" && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="ml-9">
                      <span
                        className={`text-sm ${
                          status === "completed"
                            ? "font-medium text-green-700 dark:text-green-400"
                            : status === "cancelled"
                              ? "text-red-500 line-through"
                              : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Solicitações Vinculadas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Solicitações Vinculadas
            {solicitacoesDoProcesso.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {solicitacoesDoProcesso.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {solicitacoesDoProcesso.length === 0 ? (
            <div className="px-6 pb-6 pt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Nenhuma solicitação vinculada a este processo.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {solicitacoesDoProcesso.map((sol) => (
                  <TableRow key={sol.id}>
                    <TableCell className="font-medium text-zinc-900 dark:text-zinc-100">
                      {sol.titulo}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={sol.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/solicitacoes/${sol.id}`}>
                        <Button variant="ghost" size="sm">
                          Ver
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
