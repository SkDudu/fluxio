"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/lib/data-service"
import type { Cobranca } from "@/types"

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(dateStr))
}

const statusVariant: Record<Cobranca["status"], "warning" | "success" | "destructive"> = {
  PENDENTE: "warning",
  PAGA: "success",
  ATRASADA: "destructive",
}

export default function CobrancaDetalhesPage() {
  const params = useParams()
  const { cobrancas } = useData()
  const cobranca = cobrancas.find((c) => c.id === params.id)

  if (!cobranca) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cobrança não encontrada" />
        <p className="text-sm text-zinc-500">
          <Link
            href="/financeiro/cobrancas"
            className="text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
          >
            Voltar para cobranças
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={cobranca.cliente}
        description={`Cobrança #${cobranca.id}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Valor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(cobranca.valor)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Vencimento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{formatDate(cobranca.vencimento)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={statusVariant[cobranca.status]}>
              {cobranca.status}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações da Cobrança</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Cliente</span>
            <span className="text-sm font-medium">{cobranca.cliente}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Valor</span>
            <span className="text-sm font-medium">{formatCurrency(cobranca.valor)}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Vencimento</span>
            <span className="text-sm font-medium">{formatDate(cobranca.vencimento)}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Status</span>
            <Badge variant={statusVariant[cobranca.status]}>
              {cobranca.status}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" asChild>
        <Link href="/financeiro/cobrancas">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Cobranças
        </Link>
      </Button>
    </div>
  )
}
