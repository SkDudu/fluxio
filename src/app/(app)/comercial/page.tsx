"use client"

import { useState, useMemo } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/page-header"
import { useData } from "@/lib/data-service"
import { Can } from "@/components/can"
import { Search, Plus, Eye, TrendingUp, User, Phone, CheckCircle2, XCircle } from "lucide-react"

const statusLabel: Record<string, string> = {
  NOVO: "Novo",
  EM_NEGOCIACAO: "Em Negociação",
  AGUARDANDO_PAGAMENTO: "Aguardando Pagamento",
  CONVERTIDO: "Convertido",
  PERDIDO: "Perdido",
}

const statusVariant: Record<string, "info" | "warning" | "success" | "destructive" | "secondary"> = {
  NOVO: "info",
  EM_NEGOCIACAO: "warning",
  AGUARDANDO_PAGAMENTO: "secondary",
  CONVERTIDO: "success",
  PERDIDO: "destructive",
}

const statusColors: Record<string, string> = {
  NOVO: "bg-blue-500",
  EM_NEGOCIACAO: "bg-yellow-500",
  AGUARDANDO_PAGAMENTO: "bg-purple-500",
  CONVERTIDO: "bg-green-500",
  PERDIDO: "bg-red-500",
}

const statusOrder: string[] = ["NOVO", "EM_NEGOCIACAO", "AGUARDANDO_PAGAMENTO", "CONVERTIDO", "PERDIDO"]

export default function ComercialPage() {
  const [search, setSearch] = useState("")
  const { prospects } = useData()

  const filtered = useMemo(() => {
    return prospects.filter((p) => {
      if (!search) return true
      const q = search.toLowerCase()
      return p.nome.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
    })
  }, [search, prospects])

  const grouped = useMemo(() => {
    const groups: Record<string, typeof prospects> = {}
    for (const status of statusOrder) {
      groups[status] = filtered.filter((p) => p.status === status)
    }
    return groups
  }, [filtered])

  const totalProspects = prospects.length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comercial"
        description="Pipeline de conversão de prospects em clientes"
        actions={
          <Can permissao="comercial.criar">
            <Button asChild>
              <Link href="/comercial/novo">
                <Plus className="h-4 w-4" />
                Novo Prospect
              </Link>
            </Button>
          </Can>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-5">
        {statusOrder.map((status) => (
          <Card key={status} className="border-dashed">
            <CardContent className="flex items-center justify-between p-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {statusLabel[status]}
                </p>
                <p className="text-2xl font-bold">{grouped[status].length}</p>
              </div>
              <span className={`h-3 w-3 rounded-full ${statusColors[status]}`} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Buscar por nome ou email..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Pipeline / Kanban */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statusOrder.map((status) => (
          <div key={status} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`} />
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                {statusLabel[status]}
              </h3>
              <Badge variant="secondary" className="ml-auto text-xs">
                {grouped[status].length}
              </Badge>
            </div>

            <div className="space-y-3">
              {grouped[status].length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <TrendingUp className="mb-2 h-6 w-6 text-zinc-300 dark:text-zinc-600" />
                    <p className="text-xs text-zinc-400">Nenhum prospect</p>
                  </CardContent>
                </Card>
              ) : (
                grouped[status].map((prospect) => (
                  <Card key={prospect.id} className="shadow-sm">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                              {prospect.nome}
                            </p>
                            <p className="truncate text-xs text-zinc-500">{prospect.email}</p>
                          </div>
                          <Badge variant={statusVariant[prospect.status]} className="shrink-0 text-[10px]">
                            {statusLabel[prospect.status]}
                          </Badge>
                        </div>

                        {prospect.telefone && (
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                            <Phone className="h-3 w-3" />
                            {prospect.telefone}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                          <User className="h-3 w-3" />
                          {prospect.responsavel.nome}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-zinc-400">
                            {new Date(prospect.createdAt).toLocaleDateString("pt-BR")}
                          </span>

                          {prospect.status === "CONVERTIDO" && prospect.clienteId ? (
                            <Button variant="outline" size="sm" className="h-7 text-xs" asChild>
                              <Link href={`/clientes/${prospect.clienteId}`}>
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Ver Cliente
                              </Link>
                            </Button>
                          ) : prospect.status === "PERDIDO" ? (
                            <Button variant="outline" size="sm" className="h-7 text-xs" asChild>
                              <Link href={`/comercial/${prospect.id}`}>
                                <XCircle className="mr-1 h-3 w-3" />
                                Detalhes
                              </Link>
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                              <Link href={`/comercial/${prospect.id}`}>
                                <Eye className="mr-1 h-3 w-3" />
                                Ver
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
