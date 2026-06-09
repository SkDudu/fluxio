"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowUpRight, CreditCard, FileText, TrendingUp } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/lib/data-service"

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export default function FinanceiroPage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const { contratos, cobrancas } = useData()

  useEffect(() => {
    if (!isLoading && !pode("financeiro.visualizar")) {
      router.push("/dashboard")
    }
  }, [isLoading, pode, router])

  if (!pode("financeiro.visualizar")) return null
  const receitaMensal = contratos
    .filter((c) => c.status === "ATIVO")
    .reduce((acc, c) => acc + c.valor, 0)

  const inadimplencia = cobrancas
    .filter((c) => c.status === "PENDENTE" || c.status === "ATRASADA")
    .reduce((acc, c) => acc + c.valor, 0)

  const contratosAtivos = contratos.filter((c) => c.status === "ATIVO").length

  const indicators = [
    {
      title: "Receita Mensal",
      value: formatCurrency(receitaMensal),
      icon: TrendingUp,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      title: "Inadimplência",
      value: formatCurrency(inadimplencia),
      icon: CreditCard,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/30",
    },
    {
      title: "Contratos Ativos",
      value: contratosAtivos,
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        description="Resumo financeiro do escritório"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {indicators.map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                {item.title}
              </CardTitle>
              <div className={`rounded-lg p-2 ${item.bg}`}>
                <item.icon className={`h-4 w-4 ${item.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/financeiro/contratos">
          <Card className="cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
            <CardContent className="flex items-center justify-between p-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-zinc-500" />
                  <h3 className="font-semibold">Contratos</h3>
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Gerenciar contratos ativos e encerrados
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 text-zinc-400" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/financeiro/cobrancas">
          <Card className="cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
            <CardContent className="flex items-center justify-between p-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-zinc-500" />
                  <h3 className="font-semibold">Cobranças</h3>
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Acompanhar cobranças e pagamentos
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 text-zinc-400" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
