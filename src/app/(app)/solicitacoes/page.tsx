"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Plus, Search, ArrowRight } from "lucide-react"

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
import { StatusBadge } from "@/components/status-badge"
import { EmptyState } from "@/components/empty-state"
import { Can } from "@/components/can"
import { useData } from "@/lib/data-service"

export default function SolicitacoesPage() {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [filterCliente, setFilterCliente] = useState("")
  const [filterResponsavel, setFilterResponsavel] = useState("")
  const { solicitacoes, clientes, membros } = useData()

  const filtered = useMemo(() => {
    return solicitacoes.filter((s) => {
      const term = search.toLowerCase()
      const matchSearch =
        !search ||
        s.titulo.toLowerCase().includes(term) ||
        s.cliente.nome.toLowerCase().includes(term)

      const matchStatus = !filterStatus || filterStatus === "all" || s.status === filterStatus
      const matchCliente = !filterCliente || filterCliente === "all" || s.cliente.id === filterCliente
      const matchResponsavel =
        !filterResponsavel || filterResponsavel === "all" || s.responsavel.id === filterResponsavel

      return matchSearch && matchStatus && matchCliente && matchResponsavel
    })
  }, [search, filterStatus, filterCliente, filterResponsavel])

  return (
    <div className="p-6">
      <PageHeader
        title="Solicitações"
        actions={
          <Can permissao="solicitacoes.criar">
            <Link href="/solicitacoes/nova">
              <Button>
                <Plus className="h-4 w-4" />
                Nova Solicitação
              </Button>
            </Link>
          </Can>
        }
      />

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Buscar solicitações..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="ABERTA">Aberta</SelectItem>
              <SelectItem value="AGUARDANDO_CLIENTE">
                Aguardando Cliente
              </SelectItem>
              <SelectItem value="EM_ANALISE">Em Análise</SelectItem>
              <SelectItem value="EM_EXECUCAO">Em Execução</SelectItem>
              <SelectItem value="CONCLUIDA">Concluída</SelectItem>
              <SelectItem value="CANCELADA">Cancelada</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Select value={filterCliente} onValueChange={setFilterCliente}>
            <SelectTrigger>
              <SelectValue placeholder="Cliente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os clientes</SelectItem>
              {clientes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Select
            value={filterResponsavel}
            onValueChange={setFilterResponsavel}
          >
            <SelectTrigger>
              <SelectValue placeholder="Responsável" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os responsáveis</SelectItem>
              {membros.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma solicitação encontrada"
          description="Tente ajustar os filtros ou criar uma nova solicitação."
          icon={<Search className="h-12 w-12" />}
          actionLabel="Nova Solicitação"
          onAction={() => (window.location.href = "/solicitacoes/nova")}
        />
      ) : (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Prazo</TableHead>
                <TableHead className="w-16">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/solicitacoes/${s.id}`}
                      className="text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
                    >
                      {s.titulo}
                    </Link>
                  </TableCell>
                  <TableCell className="text-zinc-600 dark:text-zinc-400">
                    {s.cliente.nome}
                  </TableCell>
                  <TableCell className="text-zinc-600 dark:text-zinc-400">
                    {s.responsavel.nome}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={s.status} />
                  </TableCell>
                  <TableCell className="text-sm text-zinc-500 dark:text-zinc-400">
                    {s.prazo?.data
                      ? new Date(s.prazo.data).toLocaleDateString("pt-BR")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/solicitacoes/${s.id}`}
                      className="inline-flex items-center justify-center"
                    >
                      <Button variant="ghost" size="icon">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
