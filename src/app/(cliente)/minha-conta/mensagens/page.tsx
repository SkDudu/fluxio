"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import Link from "next/link"
import { Send, MessageSquare, FileText, ExternalLink, Bot, User, Upload, CheckCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/lib/data-service"
import { addMensagem, getMensagensDoCliente, updateDocumentoStatus } from "@/lib/data-store"

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatDateGroup(dateStr: string) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return "Hoje"
  if (date.toDateString() === yesterday.toDateString()) return "Ontem"
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })
}

export default function MensagensPage() {
  const { user } = useAuth()
  const { solicitacoes, documentos } = useData()
  const [novaMensagem, setNovaMensagem] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null)

  const clienteId = user?.id ?? ""

  const todasMensagens = useMemo(
    () => getMensagensDoCliente(clienteId),
    [clienteId, refreshKey]
  )

  // Busca todos os docs pendentes do cliente para saber se ainda estão SOLICITADOS
  const docsPendentesMap = useMemo(() => {
    const map = new Map<string, typeof documentos[0]>()
    for (const doc of documentos) {
      if (doc.status === "SOLICITADO" && doc.solicitacao) {
        // Verifica se a solicitação pertence a este cliente
        const sol = solicitacoes.find((s) => s.id === doc.solicitacao)
        if (sol && sol.cliente.id === clienteId) {
          map.set(doc.id, doc)
        }
      }
    }
    return map
  }, [documentos, solicitacoes, clienteId])

  // Agrupa mensagens por data
  const mensagensAgrupadas = useMemo(() => {
    const grupos: Record<string, typeof todasMensagens> = {}
    for (const msg of todasMensagens) {
      const chave = msg.criadaEm.split("T")[0]
      if (!grupos[chave]) grupos[chave] = []
      grupos[chave].push(msg)
    }
    return Object.entries(grupos).sort(
      ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
    )
  }, [todasMensagens])

  const naoLidas = todasMensagens.filter((m) => !m.lida).length

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [mensagensAgrupadas])

  function handleEnviar() {
    if (!novaMensagem.trim()) return

    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId,
      autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
      texto: novaMensagem,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: true,
    })

    setNovaMensagem("")
    setRefreshKey((k) => k + 1)
  }

  function handleEnviarDocumentoClick(documentoId: string) {
    setUploadingDocId(documentoId)
    fileInputRef.current?.click()
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !uploadingDocId) return

    const doc = documentos.find((d) => d.id === uploadingDocId)
    if (!doc) return

    updateDocumentoStatus(uploadingDocId, "RECEBIDO")

    addMensagem({
      id: `msg-${Date.now()}`,
      clienteId,
      solicitacaoId: doc.solicitacao,
      autor: { nome: user?.nome ?? "Cliente", perfil: "CLIENTE" },
      texto: `📄 Documento enviado: ${doc.nome} (${file.name})`,
      tipo: "manual",
      criadaEm: new Date().toISOString(),
      lida: false,
    })

    setUploadingDocId(null)
    e.target.value = ""
    setRefreshKey((k) => k + 1)
  }

  function getSolicitacaoInfo(solicitacaoId?: string) {
    if (!solicitacaoId) return null
    const sol = solicitacoes.find((s) => s.id === solicitacaoId)
    return sol ? { id: sol.id, titulo: sol.titulo } : null
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Mensagens</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {naoLidas > 0
            ? `${naoLidas} mensagem${naoLidas !== 1 ? "ens" : ""} não lida${naoLidas !== 1 ? "s" : ""}`
            : "Acompanhe toda a comunicação com o escritório"}
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4" />
            Conversa com o Escritório
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelected}
          />

          <ScrollArea ref={scrollRef} className="h-[500px] pr-4">
            {todasMensagens.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <MessageSquare className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-600" />
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Nenhuma mensagem ainda. O escritório entrará em contato por aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {mensagensAgrupadas.map(([data, msgs]) => (
                  <div key={data}>
                    <div className="mb-3 text-center">
                      <span className="inline-block rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        {formatDateGroup(data)}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {msgs.map((msg) => {
                        const solInfo = getSolicitacaoInfo(msg.solicitacaoId)
                        const docPendente = msg.documentoId
                          ? docsPendentesMap.get(msg.documentoId)
                          : undefined
                        const isSystem = msg.tipo === "sistema"
                        const isClient = msg.autor.perfil === "CLIENTE"

                        return (
                          <div key={msg.id}>
                            <div
                              className={`flex gap-3 ${isClient ? "flex-row-reverse" : ""}`}
                            >
                              {/* Avatar */}
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                  isSystem
                                    ? "bg-zinc-100 text-zinc-400 dark:bg-zinc-800"
                                    : isClient
                                      ? "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300"
                                      : "bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                                }`}
                              >
                                {isSystem ? (
                                  <Bot className="h-4 w-4" />
                                ) : (
                                  <User className="h-4 w-4" />
                                )}
                              </div>

                              {/* Message bubble */}
                              <div className={`max-w-[75%] ${isClient ? "items-end" : ""}`}>
                                <div
                                  className={`rounded-lg px-4 py-2.5 ${
                                    isSystem
                                      ? "bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
                                      : isClient
                                        ? "bg-blue-500 text-white"
                                        : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                                  }`}
                                >
                                  <p className="text-sm whitespace-pre-wrap">{msg.texto}</p>
                                </div>

                                {/* Solicitação reference */}
                                {solInfo && (
                                  <Link
                                    href={`/minha-conta/solicitacoes/${solInfo.id}`}
                                    className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                                  >
                                    <FileText className="h-3 w-3" />
                                    {solInfo.titulo}
                                    <ExternalLink className="h-3 w-3" />
                                  </Link>
                                )}

                                <p
                                  className={`mt-0.5 text-[10px] text-zinc-400 ${
                                    isClient ? "text-right" : ""
                                  }`}
                                >
                                  {formatDateTime(msg.criadaEm)}
                                  {!msg.lida && !isClient && (
                                    <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-blue-500" />
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* Card de documento pendente para envio */}
                            {docPendente && (
                              <div className="ml-11 mt-2 rounded-lg border border-dashed border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
                                <div className="flex items-start gap-3">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900">
                                    <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                                      {docPendente.nome}
                                    </p>
                                    <p className="text-xs text-amber-600 dark:text-amber-400">
                                      {docPendente.categoria}
                                    </p>
                                    <Button
                                      size="sm"
                                      className="mt-3"
                                      onClick={() => handleEnviarDocumentoClick(docPendente.id)}
                                    >
                                      <Upload className="mr-1.5 h-4 w-4" />
                                      Selecionar Arquivo
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Documento já recebido — badge de confirmação */}
                            {msg.documentoId &&
                              !docPendente &&
                              documentos.some(
                                (d) => d.id === msg.documentoId && d.status === "RECEBIDO"
                              ) && (
                                <div className="ml-11 mt-2 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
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
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex gap-2">
            <Textarea
              placeholder="Digite sua mensagem..."
              rows={2}
              value={novaMensagem}
              onChange={(e) => setNovaMensagem(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleEnviar()
                }
              }}
              className="min-h-[44px] resize-none"
            />
            <Button
              onClick={handleEnviar}
              disabled={!novaMensagem.trim()}
              className="shrink-0 self-end"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
