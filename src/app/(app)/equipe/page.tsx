"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusIndicator } from "@/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { membrosMock } from "@/lib/mock-data"

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function EquipePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipe"
        description="Gestão de usuários do escritório"
        actions={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Usuário
          </Button>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Solicitações</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {membrosMock.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-sm text-zinc-500">
                  Nenhum membro encontrado.
                </TableCell>
              </TableRow>
            ) : (
              membrosMock.map((membro) => (
                <TableRow key={membro.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{getInitials(membro.nome)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{membro.nome}</span>
                    </div>
                  </TableCell>
                  <TableCell>{membro.email}</TableCell>
                  <TableCell>{membro.cargo}</TableCell>
                  <TableCell>{membro.solicitacoesAtribuidas}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusIndicator status={membro.status} />
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {membro.status === "ATIVO" ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/equipe/${membro.id}`}>Detalhes</Link>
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
