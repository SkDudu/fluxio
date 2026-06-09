"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, Edit, Save, X } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusIndicator } from "@/components/status-badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { getUsers, atualizarMembro } from "@/lib/auth-service"
import { PERFIL_LABEL } from "@/lib/permissions"
import type { Perfil } from "@/types"

const PERFIS_EQUIPE: { value: Perfil; label: string }[] = [
  { value: "MANAGER", label: "Gestor" },
  { value: "ACCOUNTANT", label: "Contador" },
  { value: "ANALYST", label: "Analista" },
  { value: "VIEWER", label: "Visualizador" },
]

const SUGESTOES_CARGO: Record<Perfil, string[]> = {
  OWNER: [],
  MANAGER: ["Gestor", "Supervisor", "Coordenador"],
  ACCOUNTANT: ["Contador", "Analista Fiscal", "Analista Contábil"],
  ANALYST: ["Analista DP", "Auxiliar Fiscal", "Auxiliar DP", "Assistente"],
  VIEWER: ["Estagiário", "Consultor Externo", "Auditor"],
  CLIENT: [],
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function MembroDetalhesPage() {
  const params = useParams()
  const router = useRouter()
  const { user, pode, isLoading } = useAuth()
  const [editando, setEditando] = useState(false)

  // Form state
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [cargo, setCargo] = useState("")
  const [perfil, setPerfil] = useState<Perfil>("ANALYST")
  const [status, setStatus] = useState<"ATIVO" | "INATIVO">("ATIVO")

  useEffect(() => {
    if (!isLoading && !pode("equipe.visualizar")) {
      router.push("/dashboard")
    }
  }, [isLoading, pode, router])

  if (isLoading) return null
  if (!pode("equipe.visualizar")) return null

  const membros = getUsers().filter((m: any) => m.perfil !== "CLIENT")
  const membro = membros.find((m: any) => m.id === params.id)

  if (!membro) {
    return (
      <div className="space-y-6">
        <PageHeader title="Membro não encontrado" />
        <p className="text-sm text-zinc-500">
          <Link
            href="/equipe"
            className="text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
          >
            Voltar para equipe
          </Link>
        </p>
      </div>
    )
  }

  function iniciarEdicao() {
    setNome(membro.nome)
    setEmail(membro.email)
    setCargo(membro.cargo)
    setPerfil(membro.perfil)
    setStatus(membro.status)
    setEditando(true)
  }

  function handleCargoSugerido(value: string) {
    setPerfil(value as Perfil)
    const sugestoes = SUGESTOES_CARGO[value as Perfil]
    if (sugestoes?.length > 0 && !sugestoes.includes(cargo)) {
      setCargo(sugestoes[0])
    }
  }

  function salvar() {
    if (!nome || !email || !cargo) return

    atualizarMembro(membro.id, { nome, email, cargo, perfil, status })
    setEditando(false)
    router.refresh()
  }

  function cancelar() {
    setEditando(false)
  }

  const podeEditar = pode("equipe.alterarPermissoes")
  const isOwnProfile = user?.id === membro.id
  const podeEditarEste = podeEditar || isOwnProfile

  return (
    <div className="space-y-6">
      <PageHeader
        title={membro.nome}
        description={membro.cargo}
        actions={
          podeEditarEste && !editando ? (
            <Button variant="outline" onClick={iniciarEdicao}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
          ) : editando ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={cancelar}>
                <X className="mr-2 h-4 w-4" />
                Cancelar
              </Button>
              <Button onClick={salvar}>
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
            </div>
          ) : null
        }
      />

      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg">{getInitials(membro.nome)}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">{membro.nome}</h2>
            <StatusIndicator status={membro.status} />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{membro.email}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Cargo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{membro.cargo}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Perfil de Acesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{PERFIL_LABEL[membro.perfil]}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <StatusIndicator status={membro.status} />
              <span className="text-sm font-medium">
                {membro.status === "ATIVO" ? "Ativo" : "Inativo"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {editando ? (
        <Card>
          <CardHeader>
            <CardTitle>Editar Membro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-nome">Nome</Label>
              <Input
                id="edit-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">E-mail</Label>
              <Input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {podeEditar && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-perfil">Perfil de Acesso</Label>
                  <Select value={perfil} onValueChange={handleCargoSugerido}>
                    <SelectTrigger id="edit-perfil">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PERFIS_EQUIPE.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-cargo">Cargo</Label>
                  <Select value={cargo} onValueChange={setCargo}>
                    <SelectTrigger id="edit-cargo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUGESTOES_CARGO[perfil]?.map((sug) => (
                        <SelectItem key={sug} value={sug}>
                          {sug}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={status}
                    onValueChange={(v) => setStatus(v as "ATIVO" | "INATIVO")}
                  >
                    <SelectTrigger id="edit-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ATIVO">Ativo</SelectItem>
                      <SelectItem value="INATIVO">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Informações do Membro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Nome</span>
              <span className="text-sm font-medium">{membro.nome}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Email</span>
              <span className="text-sm font-medium">{membro.email}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Cargo</span>
              <span className="text-sm font-medium">{membro.cargo}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Perfil</span>
              <span className="text-sm font-medium">{PERFIL_LABEL[membro.perfil]}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Solicitações Atribuídas</span>
              <span className="text-sm font-medium">{membro.solicitacoesAtribuidas}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Status</span>
              <span className="text-sm font-medium">
                {membro.status === "ATIVO" ? "Ativo" : "Inativo"}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Button variant="outline" asChild>
        <Link href="/equipe">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Equipe
        </Link>
      </Button>
    </div>
  )
}
