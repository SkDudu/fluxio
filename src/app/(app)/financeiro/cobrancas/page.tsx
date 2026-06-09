"use client"

import Link from "next/link"
import { DollarSign } from "lucide-react"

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

export default function CobrancasPage() {
  const { cobrancas } = useData()
  return (
    <div className="space-y-6">
      <PageHeader
        title="Cobranças"
        description="Acompanhamento de cobranças e pagamentos"
        actions={
          <Button variant="outline">
            <DollarSign className="mr-2 h-4 w-4" />
            Registrar Pagamento
          </Button>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cobrancas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-sm text-zinc-500">
                  Nenhuma cobrança encontrada.
                </TableCell>
              </TableRow>
            ) : (
              cobrancas.map((cobranca) => (
                <TableRow key={cobranca.id}>
                  <TableCell className="font-medium">{cobranca.cliente}</TableCell>
                  <TableCell>{formatCurrency(cobranca.valor)}</TableCell>
                  <TableCell>{formatDate(cobranca.vencimento)}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[cobranca.status]}>
                      {cobranca.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/financeiro/cobrancas/${cobranca.id}`}>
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
