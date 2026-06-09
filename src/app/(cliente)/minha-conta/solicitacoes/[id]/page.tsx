"use client"

import { useState, useMemo, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Send, FileText, Calendar, Upload, CheckCircle, Paperclip } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { StatusBadge } from "@/components/status-badge"
import { useData } from "@/lib/data-service"
import { useAuth } from "@/contexts/auth-context"
import { addMensagem, updateDocumentoStatus } from "@/lib/data-store"

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function ClienteSolicitacaoDetalhePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { user } = useAuth()
  const { solicitacoes, mensagens: mensagensData, documentos } = useData()

  const solicitacao = solicitacoes.find((s) => s.id === id)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null)

  const [novaMensagem, setNovaMensagem] = useState("")
  const [mensagens, setMensagens] = useState(
    mensagensData.filter((m) => m.solicitacaoId === id)
  )

  const documentosDaSolicitacao = useMemo(
    () => documentos.filter((d) => d.solicitacao === solicitacao?.id),
    [documentos, solicitacao?.id]
  )

  if (!solicitacao) {
    return (
      <div>
        <Link
          href="/minha-conta"
          className="mb-4 inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Voltar
        </Link>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" />
            <p className="text-zinc-500 dark:text-zinc-400">
              Solicitação não encontrada.
            </p>
            <Link href="/minha-conta" className="mt-6">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Minha Conta
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleEnviarMensagem = () => {
    if (!novaMensagem.trim()) return

    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
      texto: novaMensagem,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
    })

    setMensagens((prev) => [
      ...prev,
      {
        id: `msg-local-${Date.now()}`,
        clienteId: solicitacao.cliente.id,
        solicitacaoId: solicitacao.id,
        autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
        texto: novaMensagem,
        tipo: "manual",
        criadaEm: new Date().toISOString(),
        lida: true,
      },
    ])
    setNovaMensagem("")
  }

  const handleEnviarDocumentoClick = (documentoId: string) => {
    setUploadingDocId(documentoId)
    fileInputRef.current?.click()
  }

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !uploadingDocId) return

    const doc = documentosDaSolicitacao.find((d) => d.id === uploadingDocId)
    if (!doc) return

    updateDocumentoStatus(uploadingDocId, "RECEBIDO")

    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId: solicitacao.cliente.id,
      solicitacaoId: solicitacao.id,
      autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
      texto: `📄 Documento enviado: ${doc.nome} (${file.name})`,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
    })

    setMensagens((prev) => [
      ...prev,
      {
        id: `msg-local-${Date.now()}`,
        clienteId: solicitacao.cliente.id,
        solicitacaoId: solicitacao.id,
        autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
        texto: `📄 Documento enviado: ${doc.nome} (${file.name})`,
        tipo: "manual",
        criadaEm: new Date().toISOString(),
        lida: true,
      },
    ])

    setUploadingDocId(null)
    // Limpa o input para permitir re-selecionar o mesmo arquivo
    e.target.value = ""
  }

  return (
    <div>
      <Link
        href="/minha-conta"
        className="mb-4 inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50"
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Voltar para Minha Conta
      </Link>

      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
        {solicitacao.titulo}
      </h1>

      <div className="mt-4">
        <Tabs defaultValue="detalhes">
          <TabsList>
            <TabsTrigger value="detalhes">Detalhes</TabsTrigger>
            <TabsTrigger value="comunicacao">Comunicação</TabsTrigger>
            <TabsTrigger value="documentos">Documentos</TabsTrigger>
          </TabsList>

          {/* Detalhes */}
          <TabsContent value="detalhes" className="space-y-4">
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Informações da Solicitação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                      Status
                    </Label>
                    <div className="mt-1">
                      <StatusBadge status={solicitacao.status} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                      Responsável
                    </Label>
                    <p className="mt-1 text-sm font-medium">
                      {solicitacao.responsavel.nome}
                    </p>
                  </div>
                  {solicitacao.processo && (
                    <div>
                      <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                        Processo
                      </Label>
                      <p className="mt-1 text-sm font-medium">
                        {solicitacao.processo.nome}
                      </p>
                    </div>
                  )}
                  {solicitacao.prazo?.data && (
                    <div>
                      <Label className="text-xs text-zinc-500 dark:text-zinc-400">
                        Prazo
                      </Label>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                        {new Date(solicitacao.prazo.data).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Comunicação */}
          <TabsContent value="comunicacao" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Comunicação</CardTitle>
                <CardDescription>
                  {mensagens.length} mensagem{mensagens.length !== 1 ? "ens" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[350px] pr-4">
                  {mensagens.length === 0 ? (
                    <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                      Nenhuma mensagem ainda.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {mensagens.map((msg) => {
                        const docVinculado = msg.documentoId
                          ? documentosDaSolicitacao.find((d) => d.id === msg.documentoId)
                          : undefined

                        return (
                          <div key={msg.id}>
                            <div className="rounded-lg border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                  {msg.autor.nome}
                                </span>
                                <span className="text-xs text-zinc-400">
                                  {formatDateTime(msg.criadaEm)}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                                {msg.texto}
                              </p>
                            </div>

                            {/* Card de documento solicitado */}
                            {docVinculado && docVinculado.status === "SOLICITADO" && (
                              <div className="ml-6 mt-2 rounded-lg border border-dashed border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
                                <div className="flex items-start gap-3">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900">
                                    <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                                      {docVinculado.nome}
                                    </p>
                                    <p className="text-xs text-amber-600 dark:text-amber-400">
                                      {docVinculado.categoria}
                                    </p>
                                    <Button
                                      size="sm"
                                      className="mt-3"
                                      onClick={() => handleEnviarDocumentoClick(docVinculado.id)}
                                    >
                                      <Upload className="mr-1.5 h-4 w-4" />
                                      Selecionar Arquivo
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {docVinculado && docVinculado.status === "RECEBIDO" && (
                              <div className="ml-6 mt-2 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                  <span className="text-sm text-green-700 dark:text-green-400">
                                    Documento enviado com sucesso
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

            {/* Documentos com upload nativo */}
          <TabsContent value="documentos" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Documentos</CardTitle>
                <CardDescription>
                  {documentosDaSolicitacao.length} documento
                  {documentosDaSolicitacao.length !== 1 ? "s" : ""} vinculado
                  {documentosDaSolicitacao.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileSelected}
                />

                {documentosDaSolicitacao.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    Nenhum documento vinculado a esta solicitação.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {documentosDaSolicitacao.map((doc) => (
                      <div key={doc.id} className="py-3">
                        <div className="flex items-center justify-between">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                              {doc.nome}
                            </p>
                            <p className="text-xs text-zinc-400">{doc.categoria}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {doc.status === "SOLICITADO" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEnviarDocumentoClick(doc.id)}
                              >
                                <Upload className="mr-1.5 h-3.5 w-3.5" />
                                Enviar
                              </Button>
                            )}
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
                            >
                              {doc.status === "SOLICITADO" && "Aguardando envio"}
                              {doc.status === "RECEBIDO" && "Recebido"}
                              {doc.status === "APROVADO" && "Aprovado"}
                              {doc.status === "REJEITADO" && "Rejeitado"}
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-1 flex gap-4 text-xs text-zinc-400">
                          <span>Solicitado: {new Date(doc.enviadoEm).toLocaleDateString("pt-BR")}</span>
                          {doc.recebidoEm && (
                            <span>Enviado: {new Date(doc.recebidoEm).toLocaleDateString("pt-BR")}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
