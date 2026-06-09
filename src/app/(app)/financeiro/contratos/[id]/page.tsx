"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Edit } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/lib/data-service"
import type { Contrato } from "@/types"

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

const statusVariant: Record<Contrato["status"], "success" | "secondary"> = {
  ATIVO: "success",
  ENCERRADO: "secondary",
}

export default function ContratoDetalhesPage() {
  const params = useParams()
  const { contratos } = useData()
  const contrato = contratos.find((c) => c.id === params.id)

  if (!contrato) {
    return (
      <div className="space-y-6">
        <PageHeader title="Contrato não encontrado" />
        <p className="text-sm text-zinc-500">
          <Link href="/financeiro/contratos" className="text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50">
            Voltar para contratos
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={contrato.cliente}
        description={`Contrato #${contrato.id}`}
        actions={
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Valor Mensal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(contrato.valor)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Vigência
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{contrato.vigencia}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={statusVariant[contrato.status]}>
              {contrato.status}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do Contrato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Cliente</span>
            <span className="text-sm font-medium">{contrato.cliente}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Valor Mensal</span>
            <span className="text-sm font-medium">{formatCurrency(contrato.valor)}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Vigência</span>
            <span className="text-sm font-medium">{contrato.vigencia}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Status</span>
            <Badge variant={statusVariant[contrato.status]}>
              {contrato.status}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" asChild>
        <Link href="/financeiro/contratos">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Contratos
        </Link>
      </Button>
    </div>
  )
}
