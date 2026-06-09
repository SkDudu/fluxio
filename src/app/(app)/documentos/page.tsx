"use client"

import { useState } from "react"
import { Search, Upload } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useData } from "@/lib/data-service"
import type { Documento } from "@/types"

const statusVariant: Record<Documento["status"], "warning" | "info" | "success" | "destructive"> = {
  SOLICITADO: "warning",
  RECEBIDO: "info",
  APROVADO: "success",
  REJEITADO: "destructive",
}


function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(dateStr))
}

export default function DocumentosPage() {
  const [search, setSearch] = useState("")
  const [clienteFilter, setClienteFilter] = useState("all")
  const [categoriaFilter, setCategoriaFilter] = useState("all")
  const { documentos } = useData()

  const clientes = Array.from(new Set(documentos.map((d) => d.cliente)))
  const categorias = Array.from(new Set(documentos.map((d) => d.categoria)))

  const filtered = documentos.filter((doc) => {
    const matchesSearch = doc.nome.toLowerCase().includes(search.toLowerCase())
    const matchesCliente = clienteFilter === "all" || doc.cliente === clienteFilter
    const matchesCategoria = categoriaFilter === "all" || doc.categoria === categoriaFilter
    return matchesSearch && matchesCliente && matchesCategoria
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documentos"
        description="Central de documentos dos clientes"
        actions={
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Buscar documentos..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={clienteFilter} onValueChange={setClienteFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os clientes</SelectItem>
            {clientes.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoriaFilter} onValueChange={setCategoriaFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {categorias.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Enviado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-sm text-zinc-500">
                  Nenhum documento encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">{doc.nome}</TableCell>
                  <TableCell>{doc.cliente}</TableCell>
                  <TableCell>{doc.categoria}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[doc.status]}>
                      {doc.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(doc.enviadoEm)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      Visualizar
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
