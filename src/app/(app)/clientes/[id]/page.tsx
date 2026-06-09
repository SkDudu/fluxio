"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/page-header"
import { StatusBadge, StatusIndicator } from "@/components/status-badge"
import { useData } from "@/lib/data-service"
import { removeCliente } from "@/lib/data-store"
import { removerUsuario } from "@/lib/auth-service"
import { Can } from "@/components/can"
import { useAuth } from "@/contexts/auth-context"
import {
  ArrowLeft,
  Building2,
  FileText,
  GitBranch,
  FolderOpen,
  DollarSign,
  ExternalLink,
  Calendar,
  User,
  Banknote,
  Trash2,
  AlertTriangle,
} from "lucide-react"

const statusLabel: Record<string, string> = {
  EM_ANDAMENTO: "Em Andamento",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
}

const cobrancaStatusVariant: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  PAGA: "success",
  PENDENTE: "warning",
  ATRASADA: "destructive",
}

const cobrancaStatusLabel: Record<string, string> = {
  PAGA: "Paga",
  PENDENTE: "Pendente",
  ATRASADA: "Atrasada",
}

const documentoStatusVariant: Record<string, "info" | "success" | "destructive" | "warning"> = {
  SOLICITADO: "info",
  RECEBIDO: "warning",
  APROVADO: "success",
  REJEITADO: "destructive",
}

const documentoStatusLabel: Record<string, string> = {
  SOLICITADO: "Solicitado",
  RECEBIDO: "Recebido",
  APROVADO: "Aprovado",
  REJEITADO: "Rejeitado",
}

export default function ClienteDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { pode } = useAuth()
  const { clientes, solicitacoes, processos, documentos, contratos, cobrancas } = useData()
  const [removerOpen, setRemoverOpen] = useState(false)

  const cliente = useMemo(
    () => clientes.find((c) => c.id === id),
    [id, clientes]
  )

  const solicitacoesDoCliente = useMemo(
    () => solicitacoes.filter((s) => s.cliente.id === id),
    [id, solicitacoes]
  )

  const processosDoCliente = useMemo(
    () => processos.filter((p) => p.cliente.id === id),
    [id, processos]
  )

  const documentosDoCliente = useMemo(
    () =>
      documentos.filter((d) => {
        const clienteDoc = clientes.find((c) => c.nome === d.cliente)
        return clienteDoc?.id === id
      }),
    [id, documentos, clientes]
  )

  const contratosDoCliente = useMemo(
    () => contratos.filter((c) => {
      const clienteContrato = clientes.find((cl) => cl.nome === c.cliente)
      return clienteContrato?.id === id
    }),
    [id, contratos, clientes]
  )

  const cobrancasDoCliente = useMemo(
    () => cobrancas.filter((c) => {
      const clienteCobranca = clientes.find((cl) => cl.nome === c.cliente)
      return clienteCobranca?.id === id
    }),
    [id, cobrancas, clientes]
  )

  if (!cliente) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cliente não encontrado" />
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" />
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Cliente não encontrado
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              O cliente que você está procurando não existe ou foi removido.
            </p>
            <Button className="mt-6" variant="outline" asChild>
              <Link href="/clientes">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Clientes
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleRemoverCliente = () => {
    removeCliente(id)
    removerUsuario(id)
    router.push("/clientes")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={cliente.nome}
        description={`ID: ${cliente.id}`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/clientes">
              <ArrowLeft className="h-4 w-4" />
              Voltar para Clientes
            </Link>
          </Button>
        }
      />

      {/* Info bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-2">
          <StatusIndicator status={cliente.status} />
          <span className="text-sm font-medium">
            {cliente.status === "ATIVO" ? "Ativo" : "Inativo"}
          </span>
        </div>
        <Separator orientation="vertical" className="h-5" />
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <User className="h-4 w-4" />
          <span>{cliente.responsavel.nome}</span>
        </div>
        <Separator orientation="vertical" className="h-5" />
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <FileText className="h-4 w-4" />
          <span>{cliente.qtdSolicitacoes} solicitações</span>
        </div>
      </div>

      <Tabs defaultValue="resumo" className="space-y-4">
        <TabsList>
          <TabsTrigger value="resumo">
            <Building2 className="mr-2 h-4 w-4" />
            Resumo
          </TabsTrigger>
          <TabsTrigger value="solicitacoes">
            <FileText className="mr-2 h-4 w-4" />
            Solicitações
          </TabsTrigger>
          <TabsTrigger value="processos">
            <GitBranch className="mr-2 h-4 w-4" />
            Processos
          </TabsTrigger>
          <TabsTrigger value="documentos">
            <FolderOpen className="mr-2 h-4 w-4" />
            Documentos
          </TabsTrigger>
          <TabsTrigger value="financeiro">
            <DollarSign className="mr-2 h-4 w-4" />
            Financeiro
          </TabsTrigger>
        </TabsList>

        {/* === RESUMO === */}
        <TabsContent value="resumo" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Informações do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Nome da Empresa
                    </p>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {cliente.nome}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Responsável
                    </p>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {cliente.responsavel.nome}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Status
                    </p>
                    <div className="flex items-center gap-2">
                      <StatusIndicator status={cliente.status} />
                      <span className="text-sm font-medium">
                        {cliente.status === "ATIVO" ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      E-mail
                    </p>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {cliente.email || <span className="text-zinc-300 dark:text-zinc-600">Não informado</span>}
                    </p>
                  </div>
                  {cliente.telefone && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Telefone
                      </p>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {cliente.telefone}
                      </p>
                    </div>
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Membro desde
                    </p>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {new Date(cliente.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline" asChild>
                  <Link href="/solicitacoes/nova">
                    <FileText className="mr-2 h-4 w-4" />
                    Nova Solicitação
                  </Link>
                </Button>
                <Button className="w-full justify-start" variant="outline" asChild>
                  <Link href="/processos/novo">
                    <GitBranch className="mr-2 h-4 w-4" />
                    Novo Processo
                  </Link>
                </Button>
                <Can permissao="clientes.excluir">
                  <Dialog open={removerOpen} onOpenChange={setRemoverOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full justify-start" variant="outline">
                        <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                        <span className="text-red-600 dark:text-red-400">Remover Cliente</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                          Remover Cliente
                        </DialogTitle>
                        <DialogDescription>
                          Tem certeza que deseja remover <strong>{cliente.nome}</strong>?
                          Esta ação irá remover todos os dados relacionados, incluindo
                          solicitações, processos, documentos, contratos e cobranças
                          deste cliente.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setRemoverOpen(false)}>
                          Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleRemoverCliente}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remover
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </Can>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* === SOLICITAÇÕES === */}
        <TabsContent value="solicitacoes" className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {solicitacoesDoCliente.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center text-sm text-zinc-500">
                      Nenhuma solicitação encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  solicitacoesDoCliente.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.titulo}</TableCell>
                      <TableCell>
                        <StatusBadge status={s.status} />
                      </TableCell>
                      <TableCell>
                        {s.prazo ? (
                          <span className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(s.prazo.data).toLocaleDateString("pt-BR")}
                          </span>
                        ) : (
                          <span className="text-sm text-zinc-400">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/solicitacoes/${s.id}`}>
                            <ExternalLink className="h-4 w-4" />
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
        </TabsContent>

        {/* === PROCESSOS === */}
        <TabsContent value="processos" className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progresso</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {processosDoCliente.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center text-sm text-zinc-500">
                      Nenhum processo encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  processosDoCliente.map((p) => {
                    const variant =
                      p.status === "CONCLUIDO"
                        ? "success"
                        : p.status === "CANCELADO"
                          ? "destructive"
                          : "secondary"
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.nome}</TableCell>
                        <TableCell>
                          <Badge variant={variant}>
                            {statusLabel[p.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-full max-w-[120px] overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                              <div
                                className="h-full rounded-full bg-zinc-900 dark:bg-zinc-50"
                                style={{ width: `${p.progresso}%` }}
                              />
                            </div>
                            <span className="text-sm text-zinc-500 dark:text-zinc-400">
                              {p.progresso}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/processos/${p.id}`}>
                              <ExternalLink className="h-4 w-4" />
                              <span className="sr-only">Ver</span>
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* === DOCUMENTOS === */}
        <TabsContent value="documentos" className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documentosDoCliente.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center text-sm text-zinc-500">
                      Nenhum documento encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  documentosDoCliente.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="max-w-[240px] truncate font-medium">
                        {d.nome}
                      </TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        {d.categoria}
                      </TableCell>
                      <TableCell>
                        <Badge variant={documentoStatusVariant[d.status]}>
                          {documentoStatusLabel[d.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400">
                        {new Date(d.enviadoEm).toLocaleDateString("pt-BR")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* === FINANCEIRO === */}
        <TabsContent value="financeiro" className="space-y-6">
          {contratosDoCliente.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Contratos</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {contratosDoCliente.map((ct) => (
                  <Card key={ct.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          Contrato #{ct.id}
                        </CardTitle>
                        <Badge
                          variant={
                            ct.status === "ATIVO" ? "success" : "secondary"
                          }
                        >
                          {ct.status === "ATIVO" ? "Ativo" : "Encerrado"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Banknote className="h-4 w-4 text-zinc-400" />
                        <span className="font-medium">
                          {ct.valor.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                          /mês
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                        <Calendar className="h-4 w-4" />
                        <span>Vigência: {ct.vigencia}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {cobrancasDoCliente.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Cobranças</h3>
              <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Valor</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cobrancasDoCliente.map((cb) => (
                      <TableRow key={cb.id}>
                        <TableCell className="font-medium">
                          {cb.valor.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </TableCell>
                        <TableCell className="text-zinc-600 dark:text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(cb.vencimento).toLocaleDateString(
                              "pt-BR"
                            )}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={cobrancaStatusVariant[cb.status]}>
                            {cobrancaStatusLabel[cb.status]}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {contratosDoCliente.length === 0 &&
            cobrancasDoCliente.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Banknote className="mb-4 h-10 w-10 text-zinc-300 dark:text-zinc-600" />
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Nenhum dado financeiro
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Este cliente ainda não possui contratos ou cobranças
                    registrados.
                  </p>
                </CardContent>
              </Card>
            )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
