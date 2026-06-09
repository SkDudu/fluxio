"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { useData } from "@/lib/data-service"
import { getUsers } from "@/lib/auth-service"
import { addProcesso, addSolicitacao, addMensagemSistema } from "@/lib/data-store"
import { TEMPLATES, TEMPLATES_SOLICITACOES } from "@/lib/templates"

export default function NovoProcessoPage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const { clientes } = useData()
  const membros = getUsers().filter((m) => m.perfil !== "CLIENT" && m.perfil !== "OWNER")

  useEffect(() => {
    if (!isLoading && !pode("processos.criar")) {
      router.push("/processos")
    }
  }, [isLoading, pode, router])

  if (!pode("processos.criar")) return null

  const [nome, setNome] = useState("")
  const [cliente, setCliente] = useState("")
  const [responsavel, setResponsavel] = useState("")
  const [template, setTemplate] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!nome.trim() || !cliente || !responsavel || !template) return

    const clienteObj = clientes.find((c) => c.id === cliente)
    const responsavelObj = membros.find((m) => m.id === responsavel)

    const processoId = `p${Date.now()}`
    const prazo30 = new Date()
    prazo30.setDate(prazo30.getDate() + 30)

    const titulosSolicitacoes =
      template === "Personalizado" ? [] : TEMPLATES_SOLICITACOES[template] ?? []

    const novasSolicitacoes = titulosSolicitacoes.map((titulo, idx) => {
      const prazo = new Date()
      prazo.setDate(prazo.getDate() + 7 * (idx + 1))
      const solId = `s${Date.now()}_${idx}`
      return {
        id: solId,
        titulo,
        cliente: { id: cliente, nome: clienteObj?.nome ?? "" },
        processo: { id: processoId, nome: nome.trim() },
        responsavel: { id: responsavel, nome: responsavelObj?.nome ?? "" },
        status: "ABERTA" as const,
        prazo: {
          data: prazo.toISOString().split("T")[0],
          hora: "18:00",
          timezone: "America/Sao_Paulo",
        },
        criadaEm: new Date().toISOString(),
      }
    })

    const novoProcesso: import("@/types").Processo = {
      id: processoId,
      nome: nome.trim(),
      cliente: { id: cliente, nome: clienteObj?.nome ?? "" },
      responsavel: { id: responsavel, nome: responsavelObj?.nome ?? "" },
      status: "EM_ANDAMENTO",
      progresso: 0,
      solicitacoes: novasSolicitacoes.map((s) => ({
        id: s.id,
        titulo: s.titulo,
        status: s.status,
      })),
    }

    addProcesso(novoProcesso)
    novasSolicitacoes.forEach((s) => addSolicitacao(s))

    // Mensagem automática: processo criado
    addMensagemSistema({
      clienteId: cliente,
      processoId: processoId,
      texto: `🚀 Processo "${nome.trim()}" iniciado com ${novasSolicitacoes.length} solicitação${novasSolicitacoes.length !== 1 ? "ões" : ""}.`,
    })

    // Mensagens automáticas: cada solicitação criada
    novasSolicitacoes.forEach((s) => {
      addMensagemSistema({
        clienteId: cliente,
        solicitacaoId: s.id,
        processoId: processoId,
        texto: `📋 Solicitação criada: "${s.titulo}"`,
      })
    })

    router.push("/processos")
  }

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <Link
          href="/processos"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Processos
        </Link>
      </div>

      <PageHeader title="Novo Processo" description="Preencha os dados para criar um novo processo." />

      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome do Processo</Label>
              <Input
                id="nome"
                placeholder="Ex: Abertura de Empresa"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente">Cliente</Label>
              <Select value={cliente} onValueChange={setCliente} required>
                <SelectTrigger id="cliente">
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="responsavel">Responsável</Label>
              <Select value={responsavel} onValueChange={setResponsavel} required>
                <SelectTrigger id="responsavel">
                  <SelectValue placeholder="Selecione um responsável" />
                </SelectTrigger>
                <SelectContent>
                  {membros.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Template</Label>
              <Select value={template} onValueChange={setTemplate} required>
                <SelectTrigger id="template">
                  <SelectValue placeholder="Selecione um template" />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Link href="/processos">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit">Criar Processo</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
