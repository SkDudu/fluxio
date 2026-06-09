"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, Plus, Eye } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { StatusIndicator, StatusBadge } from "@/components/status-badge"
import { EmptyState } from "@/components/empty-state"
import { Can } from "@/components/can"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { useData } from "@/lib/data-service"
import type { Processo } from "@/types"

const statusLabel: Record<Processo["status"], string> = {
  EM_ANDAMENTO: "Em Andamento",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
}

export default function ProcessosPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const { processos } = useData()

  const filteredProcessos = useMemo(() => {
    if (!searchQuery.trim()) return processos

    const q = searchQuery.toLowerCase().trim()
    return processos.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) ||
        p.cliente.nome.toLowerCase().includes(q) ||
        p.responsavel.nome.toLowerCase().includes(q)
    )
  }, [searchQuery])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Processos"
        actions={
          <Can permissao="processos.criar">
            <Link href="/processos/novo">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Processo
              </Button>
            </Link>
          </Can>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="Buscar processos..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredProcessos.length === 0 ? (
        <EmptyState
          title="Nenhum processo encontrado"
          description={searchQuery ? "Tente ajustar sua busca para encontrar o processo." : "Nenhum processo cadastrado ainda. Crie o primeiro processo para começar."}
          actionLabel={searchQuery ? undefined : "Novo Processo"}
          icon={<Search className="h-8 w-8" />}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progresso</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProcessos.map((processo) => (
                  <TableRow key={processo.id}>
                    <TableCell>
                      <Link
                        href={`/processos/${processo.id}`}
                        className="font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400 transition-colors"
                      >
                        {processo.nome}
                      </Link>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      {processo.cliente.nome}
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      {processo.responsavel.nome}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StatusIndicator status={processo.status} />
                        <span className="text-sm text-zinc-700 dark:text-zinc-300">
                          {statusLabel[processo.status]}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 min-w-[2.5rem]">
                          {processo.progresso}%
                        </span>
                        <div className="h-2 w-24 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              processo.progresso === 100
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{ width: `${processo.progresso}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/processos/${processo.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          Ver
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
