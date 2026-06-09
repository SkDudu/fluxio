"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { useData } from "@/lib/data-service"
import { getUsers } from "@/lib/auth-service"

export default function NovaSolicitacaoPage() {
  const router = useRouter()
  const { clientes, processos: processosData } = useData()
  const membros = getUsers().filter((m) => m.perfil !== "CLIENT" && m.perfil !== "OWNER")
  const [titulo, setTitulo] = useState("")
  const [clienteId, setClienteId] = useState("")
  const [processoId, setProcessoId] = useState("")
  const [responsavelId, setResponsavelId] = useState("")
  const [prazo, setPrazo] = useState("")
  const [observacoes, setObservacoes] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!titulo.trim() || !clienteId || !responsavelId || !prazo) {
      alert("Preencha todos os campos obrigatórios.")
      return
    }

    alert(
      `Solicitação "${titulo}" criada com sucesso!\n\n` +
        `Cliente: ${clientes.find((c) => c.id === clienteId)?.nome}\n` +
        `Responsável: ${membros.find((m) => m.id === responsavelId)?.nome}\n` +
        `Prazo: ${new Date(prazo).toLocaleDateString("pt-BR")}\n` +
        (processoId
          ? `Processo: ${processosData.find((p) => p.id === processoId)?.nome}\n`
          : "") +
        (observacoes ? `Observações: ${observacoes}` : "")
    )

    router.push("/solicitacoes")
  }

  const processosFiltrados = processosData.filter(
    (p) => !clienteId || p.cliente.id === clienteId
  )

  return (
    <div className="p-6">
      <PageHeader title="Nova Solicitação" />

      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="titulo">
                Título <span className="text-red-500">*</span>
              </Label>
              <Input
                id="titulo"
                placeholder="Ex: Enviar Extrato Bancário"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cliente">
                  Cliente <span className="text-red-500">*</span>
                </Label>
                <Select value={clienteId} onValueChange={setClienteId}>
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
                <Label htmlFor="responsavel">
                  Responsável <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={responsavelId}
                  onValueChange={setResponsavelId}
                >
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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="processo">Processo (opcional)</Label>
                <Select value={processoId} onValueChange={setProcessoId}>
                  <SelectTrigger id="processo">
                    <SelectValue placeholder="Selecione um processo" />
                  </SelectTrigger>
                  <SelectContent>
                    {processosFiltrados.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prazo">
                  Prazo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="prazo"
                  type="date"
                  value={prazo}
                  onChange={(e) => setPrazo(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="observacoes">Observações (opcional)</Label>
              <Textarea
                id="observacoes"
                placeholder="Informações adicionais sobre a solicitação..."
                rows={4}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Link href="/solicitacoes">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit">Criar Solicitação</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
