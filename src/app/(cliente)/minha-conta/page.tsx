"use client"

import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/lib/data-service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/status-badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, FolderOpen, CheckCircle, Clock, AlertCircle, ArrowRight, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getMensagensDoCliente } from "@/lib/data-store"

const STATUS_ORDEM: Record<string, number> = {
  AGUARDANDO_CLIENTE: 0,
  ABERTA: 1,
  EM_ANALISE: 2,
  EM_EXECUCAO: 3,
  CONCLUIDA: 4,
  CANCELADA: 5,
}

export default function MinhaContaPage() {
  const { user } = useAuth()
  const { clientes, solicitacoes, documentos } = useData()

  const cliente = clientes.find((c) => c.id === user?.id)
  const clienteNome = cliente?.nome ?? user?.nome ?? "Cliente"

  const minhasSolicitacoes = solicitacoes
    .filter((s) => s.cliente.id === user?.id)
    .sort((a, b) => {
      const oA = STATUS_ORDEM[a.status] ?? 99
      const oB = STATUS_ORDEM[b.status] ?? 99
      if (oA !== oB) return oA - oB
      return new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime()
    })

  const meusDocumentos = documentos.filter((d) => {
    const clienteDoc = clientes.find((c) => c.nome === d.cliente)
    return clienteDoc?.id === user?.id
  })

  const solicitacoesPendentes = minhasSolicitacoes.filter(
    (s) => s.status === "AGUARDANDO_CLIENTE" || s.status === "ABERTA"
  ).length

  const solicitacoesConcluidas = minhasSolicitacoes.filter(
    (s) => s.status === "CONCLUIDA"
  ).length

  const documentosSolicitados = meusDocumentos.filter(
    (d) => d.status === "SOLICITADO"
  ).length

  const mensagensNaoLidas = getMensagensDoCliente(user?.id ?? "").filter(
    (m) => !m.lida
  ).length

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Olá, {clienteNome}
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Acompanhe suas solicitações e documentos
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Link href="/minha-conta/mensagens" className="block">
          <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">Mensagens</CardTitle>
              <MessageSquare className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{mensagensNaoLidas}</p>
              <p className="text-xs text-zinc-400">
                {mensagensNaoLidas === 1
                  ? "mensagem não lida"
                  : mensagensNaoLidas === 0
                    ? "nenhuma nova"
                    : "mensagens não lidas"}
              </p>
            </CardContent>
          </Card>
        </Link>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{solicitacoesPendentes}</p>
            <p className="text-xs text-zinc-400">solicitações aguardando</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Concluídas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{solicitacoesConcluidas}</p>
            <p className="text-xs text-zinc-400">solicitações finalizadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Documentos</CardTitle>
            <FolderOpen className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{documentosSolicitados}</p>
            <p className="text-xs text-zinc-400">documentos solicitados</p>
          </CardContent>
        </Card>
      </div>

      {/* Solicitações */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Minhas Solicitações</CardTitle>
            <CardDescription>
              {minhasSolicitacoes.length} solicitação{minhasSolicitacoes.length !== 1 ? "ões" : ""}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {minhasSolicitacoes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-600" />
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Nenhuma solicitação encontrada
              </p>
            </div>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-2">
                {minhasSolicitacoes.map((s) => (
                  <Link
                    key={s.id}
                    href={`/minha-conta/solicitacoes/${s.id}`}
                    className="flex items-center justify-between rounded-lg border border-zinc-100 p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0">
                        {s.status === "AGUARDANDO_CLIENTE" ? (
                          <AlertCircle className="h-5 w-5 text-amber-500" />
                        ) : s.status === "CONCLUIDA" ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Clock className="h-5 w-5 text-blue-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {s.titulo}
                        </p>
                        {s.prazo && (
                          <p className="text-xs text-zinc-400">
                            Prazo: {new Date(s.prazo.data).toLocaleDateString("pt-BR")}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={s.status} />
                      <ArrowRight className="h-4 w-4 text-zinc-300 dark:text-zinc-600" />
                    </div>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Documentos recentes */}
      {meusDocumentos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Documentos</CardTitle>
            <CardDescription>
              {meusDocumentos.length} documento{meusDocumentos.length !== 1 ? "s" : ""} vinculado{meusDocumentos.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {meusDocumentos.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {doc.nome}
                    </p>
                    <p className="text-xs text-zinc-400">{doc.categoria}</p>
                  </div>
                  <Badge
                    variant={
                      doc.status === "SOLICITADO"
                        ? "warning"
                        : doc.status === "APROVADO"
                          ? "success"
                          : doc.status === "REJEITADO"
                            ? "destructive"
                            : "secondary"
                    }
                    className="shrink-0"
                  >
                    {doc.status === "SOLICITADO" && "Aguardando envio"}
                    {doc.status === "RECEBIDO" && "Recebido"}
                    {doc.status === "APROVADO" && "Aprovado"}
                    {doc.status === "REJEITADO" && "Rejeitado"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
