"use client"

import { useState, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Send, FileText, CheckCircle, RefreshCw, Upload, Bell } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PageHeader } from "@/components/page-header"
import { StatusBadge } from "@/components/status-badge"
import { useData } from "@/lib/data-service"
import { useAuth } from "@/contexts/auth-context"
import { addDocumento, addMensagem, updateSolicitacaoStatus } from "@/lib/data-store"

const documentStatusBadge: Record<string, string> = {
  SOLICITADO: "warning",
  RECEBIDO: "info",
  APROVADO: "success",
  REJEITADO: "destructive",
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function SolicitacaoDetalhePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { user } = useAuth()
  const { solicitacoes, mensagens: mensagensData, documentos, processos } = useData()

  const solicitacao = solicitacoes.find((s) => s.id === id)
  const ehResponsavel = user?.id === solicitacao?.responsavel.id

  const temDocumentosPendentes = useMemo(() => {
    if (!solicitacao) return false
    const docsDaSol = documentos.filter((d) => d.solicitacao === solicitacao.id)
    return docsDaSol.some((d) => d.status === "SOLICITADO")
  }, [documentos, solicitacao])

  const docsPendentes = useMemo(() => {
    if (!solicitacao) return []
    return documentos.filter((d) => d.solicitacao === solicitacao.id && d.status === "SOLICITADO")
  }, [documentos, solicitacao])

  const proximaSolicitacao = useMemo(() => {
    if (!solicitacao || !solicitacao.processo) return null
    const processo = processos.find((p) => p.id === solicitacao.processo!.id)
    if (!processo) return null
    const idx = processo.solicitacoes.findIndex((s) => s.id === solicitacao.id)
    if (idx === -1 || idx >= processo.solicitacoes.length - 1) return null
    return processo.solicitacoes[idx + 1]
  }, [solicitacao, processos])
  const [novaMensagem, setNovaMensagem] = useState("")
  const [mensagens, setMensagens] = useState(
    mensagensData.filter((m) => m.solicitacaoId === id)
  )
  const [docDialogOpen, setDocDialogOpen] = useState(false)
  const [docNome, setDocNome] = useState("")
  const [docCategoria, setDocCategoria] = useState("")
  const [docDescricao, setDocDescricao] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  if (!solicitacao) {
    return (
      <div className="p-6">
        <PageHeader title="Solicitação não encontrada" />
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" />
            <p className="text-zinc-500 dark:text-zinc-400">
              A solicitação que você está procurando não existe ou foi removida.
            </p>
            <Link href="/solicitacoes" className="mt-6">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Solicitações
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const documentosDaSolicitacao = useMemo(
    () => documentos.filter((d) => d.solicitacao === solicitacao.id),
    [documentos, solicitacao.id, refreshKey]
  )

  const historicoMock = [
    {
      tipo: "criacao",
      descricao: "Solicitação criada",
      autor: solicitacao.responsavel.nome,
      data: solicitacao.criadaEm,
    },
    {
      tipo: "atribuicao",
      descricao: `Atribuída a ${solicitacao.responsavel.nome}`,
      autor: "Sistema",
      data: solicitacao.criadaEm,
    },
    ...(solicitacao.status === "EM_EXECUCAO"
      ? [
          {
            tipo: "progresso",
            descricao: "Status alterado para Em Execução",
            autor: solicitacao.responsavel.nome,
            data: solicitacao.criadaEm,
          },
        ]
      : []),
    ...(solicitacao.status === "CONCLUIDA" && solicitacao.concluidaEm
      ? [
          {
            tipo: "conclusao",
            descricao: "Solicitação concluída",
            autor: solicitacao.responsavel.nome,
            data: solicitacao.concluidaEm,
          },
        ]
      : []),
    ...(solicitacao.status === "CANCELADA"
      ? [
          {
            tipo: "cancelamento",
            descricao: "Solicitação cancelada",
            autor: solicitacao.responsavel.nome,
            data: solicitacao.criadaEm,
          },
        ]
      : []),
  ]

  const handleEnviarMensagem = () => {
    if (!novaMensagem.trim()) return

    const msg = {
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: "Você", perfil: "EQUIPE" as const },
      texto: novaMensagem,
      tipo: "manual" as const,
      criadaEm: new Date().toISOString(),
      lida: true,
    }

    addMensagem(msg)
    setMensagens((prev) => [...prev, msg])
    setNovaMensagem("")
  }

  const handleConcluir = () => {
    updateSolicitacaoStatus(solicitacao.id, "CONCLUIDA", new Date().toISOString())

    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: user?.nome ?? "Sistema", perfil: "EQUIPE" },
      texto: "Solicitação concluída.",
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
    })

    if (proximaSolicitacao) {
      router.push(`/solicitacoes/${proximaSolicitacao.id}`)
    } else {
      router.push("/solicitacoes")
    }
  }

  const handleReabrir = () => {
    alert("Solicitação reaberta com sucesso!")
    router.refresh()
  }

  const handleSolicitarDocumento = () => {
    if (!docNome.trim() || !docCategoria.trim()) return

    const novoDocumento = {
      id: `d${Date.now()}`,
      nome: docNome.trim(),
      tipo: "application/pdf",
      cliente: solicitacao.cliente.nome,
      processo: solicitacao.processo?.nome,
      solicitacao: solicitacao.id,
      categoria: docCategoria.trim(),
      enviadoEm: new Date().toISOString().split("T")[0],
      status: "SOLICITADO" as const,
    }

    addDocumento(novoDocumento)

    const mensagemTexto = docDescricao.trim()
      ? `Documento solicitado ao cliente: ${docNome.trim()}.\nDescrição: ${docDescricao.trim()}`
      : `Documento solicitado ao cliente: ${docNome.trim()}.`

    const msgCompartilhada = {
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: user?.nome ?? "Sistema", perfil: "EQUIPE" },
      texto: mensagemTexto,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
      documentoId: novoDocumento.id,
    }

    addMensagem(msgCompartilhada)

    setMensagens((prev) => [
      ...prev,
      {
        ...msgCompartilhada,
        lida: true,
      },
    ])

    setDocNome("")
    setDocCategoria("")
    setDocDescricao("")
    setDocDialogOpen(false)
    setRefreshKey((k) => k + 1)
  }

  const handleReenviarSolicitacao = (doc: { id: string; nome: string }) => {
    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: user?.nome ?? "Sistema", perfil: "EQUIPE" },
      texto: `📄 Reenvio de solicitação de documento: ${doc.nome}. Por favor, envie o documento.`,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
      documentoId: doc.id,
    })

    setMensagens((prev) => [
      ...prev,
      {
        id: `msg-local-${Date.now()}`,
        clienteId: solicitacao.cliente.id,
        solicitacaoId: solicitacao.id,
        autor: { nome: user?.nome ?? "Sistema", perfil: "EQUIPE" },
        texto: `📄 Reenvio de solicitação de documento: ${doc.nome}. Por favor, envie o documento.`,
        tipo: "manual",
        criadaEm: new Date().toISOString(),
        lida: true,
        documentoId: doc.id,
      },
    ])
  }

  return (
    <div className="p-6">
      {/* Back link */}
      <Link
        href="/solicitacoes"
        className="mb-4 inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Voltar para Solicitações
      </Link>

      <PageHeader title={solicitacao.titulo} />

      {/* Tabs */}
      <Tabs defaultValue="informacoes" className="mt-2">
        <TabsList>
          <TabsTrigger value="informacoes">Informações</TabsTrigger>
          <TabsTrigger value="comunicacao">Comunicação</TabsTrigger>
          <TabsTrigger value="documentos">Documentos</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        {/* Tab: Informações */}
        <TabsContent value="informacoes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes da Solicitação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                    Cliente
                  </Label>
                  <p className="mt-1 text-sm font-medium">
                    {solicitacao.cliente.nome}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                    Responsável
                  </Label>
                  <p className="mt-1 text-sm font-medium">
                    {solicitacao.responsavel.nome}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                    Prazo
                  </Label>
                  <p className="mt-1 text-sm font-medium">
                    {solicitacao.prazo?.data
                      ? formatDate(solicitacao.prazo.data)
                      : "Sem prazo definido"}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                    Status
                  </Label>
                  <div className="mt-1">
                    <StatusBadge status={solicitacao.status} />
                  </div>
                </div>
              </div>

              {solicitacao.processo && (
                <div>
                  <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                    Processo Vinculado
                  </Label>
                  <p className="mt-1 text-sm font-medium">
                    {solicitacao.processo.nome}
                  </p>
                </div>
              )}

              <Separator />

              {temDocumentosPendentes && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                    Documentos pendentes para conclusão
                  </p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-700 dark:text-amber-400">
                    {docsPendentes.map((doc) => (
                      <li key={doc.id}>
                        {doc.nome}{" "}
                        <span className="text-amber-500">({doc.categoria})</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-500">
                    Aguarde o recebimento de todos os documentos para concluir.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {(solicitacao.status === "ABERTA" ||
                  solicitacao.status === "EM_EXECUCAO" ||
                  solicitacao.status === "EM_ANALISE" ||
                  solicitacao.status === "AGUARDANDO_CLIENTE") && (
                  <Button
                    onClick={handleConcluir}
                    disabled={temDocumentosPendentes}
                    title={
                      temDocumentosPendentes
                        ? "Aguardando envio de documentos pendentes"
                        : ""
                    }
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Concluir
                    {proximaSolicitacao && " e Avançar"}
                  </Button>
                )}
                {(solicitacao.status === "CONCLUIDA" ||
                  solicitacao.status === "CANCELADA") && (
                  <Button variant="outline" onClick={handleReabrir}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reabrir
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Comunicação */}
        <TabsContent value="comunicacao">
          <Card>
            <CardHeader>
              <CardTitle>Comunicação</CardTitle>
              <CardDescription>
                {mensagens.length} mensagem
                {mensagens.length !== 1 ? "ens" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] pr-4">
                {mensagens.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    Nenhuma mensagem ainda. Envie a primeira mensagem abaixo.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {mensagens.map((msg) => {
                      const docVinculado = msg.documentoId
                        ? documentosDaSolicitacao.find((d) => d.id === msg.documentoId)
                        : undefined

                      return (
                        <div key={msg.id}>
                          <div
                            className="rounded-lg border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {msg.autor.nome}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-zinc-400">
                                  {formatDateTime(msg.criadaEm)}
                                </span>
                                {!msg.lida && (
                                  <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                                )}
                              </div>
                            </div>
                            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                              {msg.texto}
                            </p>
                          </div>

                          {/* Card de status do documento no escritório */}
                          {docVinculado && docVinculado.status === "RECEBIDO" && (
                            <div className="ml-6 mt-2 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span className="text-sm text-green-700 dark:text-green-400">
                                  Documento recebido: {docVinculado.nome}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
            <CardFooter className="flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <Textarea
                placeholder="Digite sua mensagem..."
                rows={3}
                value={novaMensagem}
                onChange={(e) => setNovaMensagem(e.target.value)}
              />
              <div className="flex w-full justify-end">
                <Button onClick={handleEnviarMensagem}>
                  <Send className="mr-2 h-4 w-4" />
                  Enviar
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Tab: Documentos */}
        <TabsContent value="documentos">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Documentos</CardTitle>
                <CardDescription>
                  {documentosDaSolicitacao.length} documento
                  {documentosDaSolicitacao.length !== 1 ? "s" : ""} vinculado
                  {documentosDaSolicitacao.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
              <Dialog open={docDialogOpen} onOpenChange={setDocDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Solicitar Documento
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Solicitar Documento</DialogTitle>
                    <DialogDescription>
                      Preencha os detalhes para solicitar um novo documento ao
                      cliente.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="space-y-2">
                      <Label htmlFor="doc-nome">Nome do Documento</Label>
                      <Input
                        id="doc-nome"
                        placeholder="Ex: Contrato Social"
                        value={docNome}
                        onChange={(e) => setDocNome(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doc-categoria">Categoria</Label>
                      <Input
                        id="doc-categoria"
                        placeholder="Ex: Jurídico"
                        value={docCategoria}
                        onChange={(e) => setDocCategoria(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doc-descricao">Descrição</Label>
                      <Textarea
                        id="doc-descricao"
                        placeholder="Detalhes do documento solicitado..."
                        value={docDescricao}
                        onChange={(e) => setDocDescricao(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDocDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSolicitarDocumento} disabled={!docNome.trim() || !docCategoria.trim()}>
                      <Upload className="mr-2 h-4 w-4" />
                      Solicitar
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {documentosDaSolicitacao.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  Nenhum documento vinculado a esta solicitação.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Solicitado em</TableHead>
                      <TableHead>Recebido em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documentosDaSolicitacao.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">
                          {doc.nome}
                        </TableCell>
                        <TableCell className="text-zinc-600 dark:text-zinc-400">
                          {doc.categoria}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              documentStatusBadge[
                                doc.status
                              ] as "warning" | "info" | "success" | "destructive"
                            }
                          >
                            {doc.status === "SOLICITADO" && "Solicitado"}
                            {doc.status === "RECEBIDO" && "Recebido"}
                            {doc.status === "APROVADO" && "Aprovado"}
                            {doc.status === "REJEITADO" && "Rejeitado"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-zinc-500 dark:text-zinc-400">
                          {formatDate(doc.enviadoEm)}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-500 dark:text-zinc-400">
                          {doc.recebidoEm ? formatDate(doc.recebidoEm) : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          {ehResponsavel && doc.status === "SOLICITADO" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReenviarSolicitacao(doc)}
                            >
                              <Bell className="mr-1 h-3.5 w-3.5" />
                              Reenviar
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Histórico */}
        <TabsContent value="historico">
          <Card>
            <CardHeader>
              <CardTitle>Histórico</CardTitle>
              <CardDescription>
                Acompanhe as alterações no status e atividades da solicitação.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative space-y-0">
                {historicoMock.map((evento, idx) => (
                  <div key={idx} className="relative flex gap-4 pb-8 last:pb-0">
                    {/* Timeline line */}
                    {idx < historicoMock.length - 1 && (
                      <div className="absolute left-[7px] top-4 h-full w-px bg-zinc-200 dark:bg-zinc-700" />
                    )}

                    {/* Timeline dot */}
                    <div className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                      <div
                        className={`h-4 w-4 rounded-full border-2 ${
                          evento.tipo === "criacao"
                            ? "border-blue-500 bg-blue-100 dark:bg-blue-900"
                            : evento.tipo === "conclusao"
                              ? "border-green-500 bg-green-100 dark:bg-green-900"
                              : evento.tipo === "cancelamento"
                                ? "border-red-500 bg-red-100 dark:bg-red-900"
                                : "border-zinc-400 bg-zinc-100 dark:bg-zinc-800"
                        }`}
                      />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {evento.descricao}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {evento.autor} — {formatDateTime(evento.data)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
