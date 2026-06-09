"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { PageHeader } from "@/components/page-header"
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
import { useData } from "@/lib/data-service"
import type { Contrato } from "@/types"

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

const statusVariant: Record<Contrato["status"], "success" | "secondary"> = {
  ATIVO: "success",
  ENCERRADO: "secondary",
}

export default function ContratosPage() {
  const { contratos } = useData()
  return (
    <div className="space-y-6">
      <PageHeader
        title="Contratos"
        description="Listagem de contratos"
        actions={
          <Link href="/financeiro/contratos/novo">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Contrato
            </Button>
          </Link>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Vigência</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contratos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-sm text-zinc-500">
                  Nenhum contrato encontrado.
                </TableCell>
              </TableRow>
            ) : (
              contratos.map((contrato) => (
                <TableRow key={contrato.id}>
                  <TableCell className="font-medium">{contrato.cliente}</TableCell>
                  <TableCell>{formatCurrency(contrato.valor)}</TableCell>
                  <TableCell>{contrato.vigencia}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[contrato.status]}>
                      {contrato.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/financeiro/contratos/${contrato.id}`}>
                        Detalhes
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
