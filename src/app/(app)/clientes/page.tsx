"use client"

import { useState, useMemo } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/components/page-header"
import { StatusIndicator } from "@/components/status-badge"
import { useData } from "@/lib/data-service"
import { Can } from "@/components/can"
import { Search, Plus, Eye, Users } from "lucide-react"

export default function ClientesPage() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("todos")
  const { clientes } = useData()

  const filtered = useMemo(() => {
    return clientes.filter((c) => {
      const matchesSearch =
        !search ||
        c.nome.toLowerCase().includes(search.toLowerCase()) ||
        c.responsavel.nome.toLowerCase().includes(search.toLowerCase())
      const matchesStatus =
        statusFilter === "todos" || c.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Gerencie os clientes do escritório"
        actions={
          <Can permissao="clientes.criar">
            <Button asChild>
              <Link href="/clientes/novo">
                <Plus className="h-4 w-4" />
                Novo Cliente
              </Link>
            </Button>
          </Can>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Buscar clientes..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filtrar status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              <SelectItem value="ATIVO">Ativo</SelectItem>
              <SelectItem value="INATIVO">Inativo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead className="hidden md:table-cell">E-mail</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Solicitações</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-sm text-zinc-500">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
                    <span>Nenhum cliente encontrado</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell>
                    <Link
                      href={`/clientes/${cliente.id}`}
                      className="font-medium text-zinc-900 underline-offset-4 hover:text-zinc-600 hover:underline dark:text-zinc-50 dark:hover:text-zinc-400"
                    >
                      {cliente.nome}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden text-zinc-500 md:table-cell">
                    {cliente.email || <span className="text-zinc-300 dark:text-zinc-600">—</span>}
                  </TableCell>
                  <TableCell className="text-zinc-600 dark:text-zinc-400">
                    {cliente.responsavel.nome}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusIndicator status={cliente.status} />
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {cliente.status === "ATIVO" ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{cliente.qtdSolicitacoes}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/clientes/${cliente.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Ver</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
