"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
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
import { getUsers } from "@/lib/auth-service"
import { addProspect } from "@/lib/data-store"
import { ArrowLeft, TrendingUp } from "lucide-react"

const ORIGENS = ["Indicação", "Site", "Google", "Redes Sociais", "Outro"]

export default function NovoProspectPage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const membros = getUsers().filter((m) => m.perfil !== "CLIENT")

  useEffect(() => {
    if (!isLoading && !pode("comercial.criar")) {
      router.push("/comercial")
    }
  }, [isLoading, pode, router])

  if (!pode("comercial.criar")) return null

  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [origem, setOrigem] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [responsavelId, setResponsavelId] = useState("")

  const responsavelSelecionado = responsavelId
    ? membros.find((m) => m.id === responsavelId)
    : null

  function handleCriarProspect() {
    if (!nome.trim() || !email.trim() || !responsavelId) return

    const prospectId = `pr${Date.now()}`

    const novoProspect: import("@/types").Prospect = {
      id: prospectId,
      nome: nome.trim(),
      email: email.trim(),
      telefone: telefone.trim() || undefined,
      origem: origem || undefined,
      observacoes: observacoes.trim() || undefined,
      responsavel: { id: responsavelId, nome: responsavelSelecionado?.nome ?? "" },
      status: "NOVO",
      createdAt: new Date().toISOString(),
    }

    addProspect(novoProspect)
    router.push("/comercial")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo Prospect"
        description="Adicione um novo prospect ao pipeline comercial"
        actions={
          <Button variant="outline" asChild>
            <Link href="/comercial">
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
              <TrendingUp className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div>
              <CardTitle>Informações do Prospect</CardTitle>
              <CardDescription>
                Preencha os dados do lead para iniciar o acompanhamento
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome">
                Nome <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                placeholder="Nome completo ou empresa"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                E-mail <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="contato@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="telefone">
                Telefone{" "}
                <span className="text-xs font-normal text-zinc-400">(opcional)</span>
              </Label>
              <Input
                id="telefone"
                placeholder="(11) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="origem">
                Origem{" "}
                <span className="text-xs font-normal text-zinc-400">(opcional)</span>
              </Label>
              <Select value={origem} onValueChange={setOrigem}>
                <SelectTrigger id="origem">
                  <SelectValue placeholder="Selecione a origem" />
                </SelectTrigger>
                <SelectContent>
                  {ORIGENS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsavel">
              Responsável <span className="text-red-500">*</span>
            </Label>
            <Select value={responsavelId} onValueChange={setResponsavelId}>
              <SelectTrigger id="responsavel">
                <SelectValue placeholder="Selecione um responsável" />
              </SelectTrigger>
              <SelectContent>
                {membros.map((membro) => (
                  <SelectItem key={membro.id} value={membro.id}>
                    {membro.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">
              Observações{" "}
              <span className="text-xs font-normal text-zinc-400">(opcional)</span>
            </Label>
            <Textarea
              id="observacoes"
              placeholder="Informações adicionais sobre o prospect..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
        <Separator />
        <CardFooter className="justify-between pt-6">
          <Button variant="outline" asChild>
            <Link href="/comercial">Cancelar</Link>
          </Button>
          <Button
            disabled={!nome.trim() || !email.trim() || !responsavelId}
            onClick={handleCriarProspect}
          >
            Criar Prospect
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
