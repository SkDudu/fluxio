"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Edit } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { StatusIndicator } from "@/components/status-badge"
import { Separator } from "@/components/ui/separator"
import { membrosMock } from "@/lib/mock-data"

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
  const membro = membrosMock.find((m) => m.id === params.id)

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

  return (
    <div className="space-y-6">
      <PageHeader
        title={membro.nome}
        description={membro.cargo}
        actions={
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Button>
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
              Solicitações Atribuídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{membro.solicitacoesAtribuidas}</div>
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
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Solicitações Atribuídas</span>
            <span className="text-sm font-medium">{membro.solicitacoesAtribuidas}</span>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" asChild>
        <Link href="/equipe">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Equipe
        </Link>
      </Button>
    </div>
  )
}
