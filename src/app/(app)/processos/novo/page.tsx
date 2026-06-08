"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { clientesMock, membrosMock } from "@/lib/mock-data"

const templates = [
  "Abertura de Empresa",
  "Alteração Contratual",
  "Imposto de Renda",
  "Encerramento de Empresa",
  "Personalizado",
] as const

export default function NovoProcessoPage() {
  const [nome, setNome] = useState("")
  const [cliente, setCliente] = useState("")
  const [responsavel, setResponsavel] = useState("")
  const [template, setTemplate] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const dados = {
      nome,
      cliente: clientesMock.find((c) => c.id === cliente),
      responsavel: membrosMock.find((m) => m.id === responsavel),
      template,
    }

    alert(JSON.stringify(dados, null, 2))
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
                  {clientesMock.map((c) => (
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
                  {membrosMock.map((m) => (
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
                  {templates.map((t) => (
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
