"use client"

import Link from "next/link"
import { useState } from "react"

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
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Separator } from "@/components/ui/separator"
import { membrosMock } from "@/lib/mock-data"
import { ArrowLeft, Building2 } from "lucide-react"

export default function NovoClientePage() {
  const [nome, setNome] = useState("")
  const [responsavelId, setResponsavelId] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")

  const responsavelSelecionado = responsavelId
    ? membrosMock.find((m) => m.id === responsavelId)
    : null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo Cliente"
        description="Adicione um novo cliente ao escritório"
        actions={
          <Button variant="outline" asChild>
            <Link href="/clientes">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Link>
          </Button>
        }
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <Building2 className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div>
              <CardTitle>Informações do Cliente</CardTitle>
              <CardDescription>
                Preencha os dados cadastrais do novo cliente
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome da Empresa</Label>
            <Input
              id="nome"
              placeholder="Razão social ou nome fantasia"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsavel">Responsável</Label>
            <Select value={responsavelId} onValueChange={setResponsavelId}>
              <SelectTrigger id="responsavel">
                <SelectValue placeholder="Selecione um responsável" />
              </SelectTrigger>
              <SelectContent>
                {membrosMock.map((membro) => (
                  <SelectItem key={membro.id} value={membro.id}>
                    {membro.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="contato@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">
                Telefone{" "}
                <span className="text-xs font-normal text-zinc-400">
                  (opcional)
                </span>
              </Label>
              <Input
                id="telefone"
                placeholder="(11) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
        <Separator />
        <CardFooter className="justify-between pt-6">
          <Button variant="outline" asChild>
            <Link href="/clientes">Cancelar</Link>
          </Button>
          <Button
            disabled={!nome || !responsavelId || !email}
          >
            Criar Cliente
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
