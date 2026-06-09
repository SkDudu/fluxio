"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/page-header"
import { useData } from "@/lib/data-service"
import { useAuth } from "@/contexts/auth-context"
import { getUsers } from "@/lib/auth-service"
import {
  updateProspect,
  updateProspectStatus,
  removeProspect,
  addProposta,
  converterProspectEmCliente,
} from "@/lib/data-store"
import { Can } from "@/components/can"
import { TEMPLATES } from "@/lib/templates"
import {
  ArrowLeft,
  TrendingUp,
  User,
  Phone,
  Mail,
  Calendar,
  Building2,
  FileText,
  DollarSign,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  Trash2,
  Loader2,
} from "lucide-react"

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

const propostaStatusVariant: Record<string, "secondary" | "success" | "destructive" | "info"> = {
  PENDENTE: "secondary",
  ENVIADA: "info",
  ACEITA: "success",
  RECUSADA: "destructive",
}

const propostaStatusLabel: Record<string, string> = {
  PENDENTE: "Pendente",
  ENVIADA: "Enviada",
  ACEITA: "Aceita",
  RECUSADA: "Recusada",
}

export default function ProspectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { pode } = useAuth()
  const { prospects, clientes } = useData()
  const membros = getUsers().filter((m) => m.perfil !== "CLIENT")
  const [isConverting, setIsConverting] = useState(false)
  const [conversionMessage, setConversionMessage] = useState<string | null>(null)

  const prospect = useMemo(
    () => prospects.find((p) => p.id === id),
    [id, prospects]
  )

  // Form states
  const [propostaValor, setPropostaValor] = useState("")
  const [propostaDescricao, setPropostaDescricao] = useState("")

  const [templateProcesso, setTemplateProcesso] = useState("")
  const [responsavelProcesso, setResponsavelProcesso] = useState("")

  if (!prospect) {
    return (
      <div className="space-y-6">
        <PageHeader title="Prospect não encontrado" />
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <TrendingUp className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" />
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Prospect não encontrado
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              O prospect que você está procurando não existe ou foi removido.
            </p>
            <Button className="mt-6" variant="outline" asChild>
              <Link href="/comercial">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Comercial
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleEnviarProposta = () => {
    if (!propostaValor || !propostaDescricao.trim()) return

    addProposta(prospect.id, {
      id: `prop${Date.now()}`,
      valor: parseFloat(propostaValor),
      descricao: propostaDescricao.trim(),
      status: "ENVIADA",
      enviadaEm: new Date().toISOString(),
    })

    setPropostaValor("")
    setPropostaDescricao("")
    router.refresh()
  }

  const handleGerarCobranca = () => {
    const valor = prospect.proposta?.valor ?? 0
    updateProspect(id, {
      cobrancaValor: valor,
      cobrancaStatus: "PENDENTE",
      status: "AGUARDANDO_PAGAMENTO",
    })
    router.refresh()
  }

  const handleConfirmarPagamento = () => {
    updateProspect(id, {
      cobrancaStatus: "PAGA",
    })
    router.refresh()
  }

  const handleConverterEmCliente = () => {
    if (!templateProcesso || !responsavelProcesso || isConverting) return

    setIsConverting(true)
    setConversionMessage(null)

    try {
      const clienteId = converterProspectEmCliente(
        prospect.id,
        responsavelProcesso,
        templateProcesso
      )

      if (clienteId) {
        setConversionMessage(`Cliente criado com sucesso! ID: ${clienteId}`)
        setTimeout(() => {
          router.push(`/clientes/${clienteId}`)
        }, 1500)
      } else {
        setConversionMessage("Erro ao converter prospect.")
      }
    } catch {
      setConversionMessage("Erro ao converter prospect.")
    } finally {
      setIsConverting(false)
    }
  }

  const handleMarcarPerdido = () => {
    updateProspectStatus(id, "PERDIDO")
    router.refresh()
  }

  const handleReativar = () => {
    updateProspectStatus(id, "EM_NEGOCIACAO")
    router.refresh()
  }

  const handleRemover = () => {
    removeProspect(id)
    router.push("/comercial")
  }

  const clienteVinculado = prospect.clienteId
    ? clientes.find((c) => c.id === prospect.clienteId)
    : null

  // Determine which steps are active
  const steps = [
    { key: "criado", label: "Prospect Criado", done: true },
    { key: "proposta", label: "Enviar Proposta", done: !!prospect.proposta },
    { key: "cobranca", label: "Gerar Cobrança", done: !!prospect.cobrancaStatus },
    { key: "pagamento", label: "Confirmar Pagamento", done: prospect.cobrancaStatus === "PAGA" },
    { key: "conversao", label: "Converter em Cliente", done: prospect.status === "CONVERTIDO" },
  ]

  const currentStepIndex = steps.findIndex((s) => !s.done)

  return (
    <div className="space-y-6">
      <PageHeader
        title={prospect.nome}
        description={prospect.email}
        actions={
          <div className="flex items-center gap-2">
            {prospect.status === "CONVERTIDO" && clienteVinculado && (
              <Button variant="outline" asChild>
                <Link href={`/clientes/${clienteVinculado.id}`}>
                  <CheckCircle2 className="h-4 w-4" />
                  Ver Cliente
                </Link>
              </Button>
            )}
            {prospect.status !== "CONVERTIDO" && prospect.status !== "PERDIDO" && (
              <Can permissao="comercial.editar">
                <Button variant="outline" onClick={handleMarcarPerdido}>
                  <XCircle className="h-4 w-4" />
                  Marcar como Perdido
                </Button>
              </Can>
            )}
            {prospect.status === "PERDIDO" && (
              <Can permissao="comercial.editar">
                <Button variant="outline" onClick={handleReativar}>
                  <RefreshCw className="h-4 w-4" />
                  Reativar Prospect
                </Button>
              </Can>
            )}
            <Can permissao="comercial.excluir">
              <Button variant="outline" onClick={handleRemover}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </Can>
            <Button variant="outline" asChild>
              <Link href="/comercial">
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </Link>
            </Button>
          </div>
        }
      />

      {/* Info bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant[prospect.status]}>
            {statusLabel[prospect.status]}
          </Badge>
        </div>
        <Separator orientation="vertical" className="h-5" />
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <User className="h-4 w-4" />
          <span>{prospect.responsavel.nome}</span>
        </div>
        <Separator orientation="vertical" className="h-5" />
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <Calendar className="h-4 w-4" />
          <span>Criado em {new Date(prospect.createdAt).toLocaleDateString("pt-BR")}</span>
        </div>
        {prospect.convertidoEm && (
          <>
            <Separator orientation="vertical" className="h-5" />
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Convertido em {new Date(prospect.convertidoEm).toLocaleDateString("pt-BR")}</span>
            </div>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column - Info */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Nome</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{prospect.nome}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">E-mail</p>
                <p className="flex items-center gap-1.5 text-sm text-zinc-900 dark:text-zinc-100">
                  <Mail className="h-3.5 w-3.5 text-zinc-400" />
                  {prospect.email}
                </p>
              </div>
              {prospect.telefone && (
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Telefone</p>
                  <p className="flex items-center gap-1.5 text-sm text-zinc-900 dark:text-zinc-100">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    {prospect.telefone}
                  </p>
                </div>
              )}
              {prospect.origem && (
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Origem</p>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100">{prospect.origem}</p>
                </div>
              )}
              {prospect.observacoes && (
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Observações</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{prospect.observacoes}</p>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Responsável</p>
                <p className="flex items-center gap-1.5 text-sm text-zinc-900 dark:text-zinc-100">
                  <User className="h-3.5 w-3.5 text-zinc-400" />
                  {prospect.responsavel.nome}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Proposta info if exists */}
          {prospect.proposta && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Proposta</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Valor</p>
                  <p className="flex items-center gap-1.5 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    {prospect.proposta.valor.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Descrição</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{prospect.proposta.descricao}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Status</p>
                  <Badge variant={propostaStatusVariant[prospect.proposta.status]}>
                    {propostaStatusLabel[prospect.proposta.status]}
                  </Badge>
                </div>
                {prospect.proposta.enviadaEm && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Enviada em</p>
                    <p className="text-sm text-zinc-500">
                      {new Date(prospect.proposta.enviadaEm).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Cobrança info if exists */}
          {prospect.cobrancaStatus && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cobrança</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Valor</p>
                  <p className="flex items-center gap-1.5 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    {(prospect.cobrancaValor ?? 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Status</p>
                  <Badge variant={prospect.cobrancaStatus === "PAGA" ? "success" : "warning"}>
                    {prospect.cobrancaStatus === "PAGA" ? "Paga" : "Pendente"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column - Pipeline */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pipeline de Conversão</CardTitle>
              <CardDescription>
                Acompanhe o progresso da conversão deste prospect em cliente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {steps.map((step, index) => {
                  const isActive = index === currentStepIndex
                  const isPast = index < currentStepIndex
                  const isFuture = index > currentStepIndex

                  return (
                    <div key={step.key} className="relative flex gap-4 pb-8 last:pb-0">
                      {/* Timeline line */}
                      {index < steps.length - 1 && (
                        <div
                          className={`absolute left-[17px] top-8 h-full w-[2px] ${
                            isPast ? "bg-green-400" : "bg-zinc-200 dark:bg-zinc-700"
                          }`}
                        />
                      )}

                      {/* Timeline dot */}
                      <div className="relative z-10 mt-1">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                            isPast
                              ? "border-green-500 bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400"
                              : isActive
                                ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                                : "border-zinc-300 bg-white text-zinc-400 dark:border-zinc-600 dark:bg-zinc-900"
                          }`}
                        >
                          {isPast ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <span className="text-sm font-bold">{index + 1}</span>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-sm font-semibold ${
                              isPast
                                ? "text-green-700 dark:text-green-400"
                                : isActive
                                  ? "text-blue-700 dark:text-blue-400"
                                  : "text-zinc-500 dark:text-zinc-400"
                            }`}
                          >
                            {step.label}
                          </h4>
                          {isPast && (
                            <Badge variant="success" className="text-[10px]">
                              Concluído
                            </Badge>
                          )}
                          {isActive && (
                            <Badge variant="info" className="text-[10px]">
                              Pendente
                            </Badge>
                          )}
                        </div>

                        <div className="mt-3">
                          {step.key === "criado" && (
                            <div className="space-y-2">
                              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                Prospect registrado no sistema.
                              </p>
                              <p className="text-xs text-zinc-400">
                                {new Date(prospect.createdAt).toLocaleString("pt-BR")}
                              </p>
                            </div>
                          )}

                          {step.key === "proposta" && (
                            <>
                              {prospect.proposta ? (
                                <div className="space-y-2">
                                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    Proposta enviada em{" "}
                                    {prospect.proposta.enviadaEm
                                      ? new Date(prospect.proposta.enviadaEm).toLocaleDateString("pt-BR")
                                      : "—"}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    <Badge variant={propostaStatusVariant[prospect.proposta.status]}>
                                      {propostaStatusLabel[prospect.proposta.status]}
                                    </Badge>
                                  </div>
                                </div>
                              ) : (
                                prospect.status !== "PERDIDO" && (
                                  <Can permissao="comercial.editar">
                                    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                                      <div className="space-y-2">
                                        <Label htmlFor="propostaValor">Valor da Proposta</Label>
                                        <Input
                                          id="propostaValor"
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          placeholder="0,00"
                                          value={propostaValor}
                                          onChange={(e) => setPropostaValor(e.target.value)}
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="propostaDescricao">Descrição</Label>
                                        <Textarea
                                          id="propostaDescricao"
                                          placeholder="Descreva os serviços incluídos na proposta..."
                                          value={propostaDescricao}
                                          onChange={(e) => setPropostaDescricao(e.target.value)}
                                          rows={2}
                                        />
                                      </div>
                                      <Button
                                        size="sm"
                                        disabled={!propostaValor || !propostaDescricao.trim()}
                                        onClick={handleEnviarProposta}
                                      >
                                        <Send className="mr-2 h-4 w-4" />
                                        Enviar Proposta
                                      </Button>
                                    </div>
                                  </Can>
                                )
                              )}
                            </>
                          )}

                          {step.key === "cobranca" && (
                            <>
                              {prospect.cobrancaStatus ? (
                                <div className="space-y-2">
                                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    Cobrança gerada no valor de{" "}
                                    <strong>
                                      {(prospect.cobrancaValor ?? 0).toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL",
                                      })}
                                    </strong>
                                  </p>
                                  <Badge variant={prospect.cobrancaStatus === "PAGA" ? "success" : "warning"}>
                                    {prospect.cobrancaStatus === "PAGA" ? "Paga" : "Pendente"}
                                  </Badge>
                                </div>
                              ) : (
                                prospect.proposta &&
                                prospect.status !== "PERDIDO" &&
                                prospect.status !== "CONVERTIDO" && (
                                  <Can permissao="comercial.editar">
                                    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                                      <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                        Valor a cobrar:{" "}
                                        <strong>
                                          {(prospect.proposta.valor ?? 0).toLocaleString("pt-BR", {
                                            style: "currency",
                                            currency: "BRL",
                                          })}
                                        </strong>
                                      </p>
                                      <Button size="sm" onClick={handleGerarCobranca}>
                                        <DollarSign className="mr-2 h-4 w-4" />
                                        Gerar Cobrança
                                      </Button>
                                    </div>
                                  </Can>
                                )
                              )}
                            </>
                          )}

                          {step.key === "pagamento" && (
                            <>
                              {prospect.cobrancaStatus === "PAGA" ? (
                                <div className="space-y-2">
                                  <p className="text-sm text-green-600 dark:text-green-400">
                                    Pagamento confirmado!
                                  </p>
                                </div>
                              ) : prospect.cobrancaStatus === "PENDENTE" && prospect.status !== "CONVERTIDO" ? (
                                <Can permissao="comercial.editar">
                                  <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                      Confirme o recebimento do pagamento para prosseguir com a conversão.
                                    </p>
                                    <Button size="sm" onClick={handleConfirmarPagamento}>
                                      <CheckCircle2 className="mr-2 h-4 w-4" />
                                      Confirmar Pagamento
                                    </Button>
                                  </div>
                                </Can>
                              ) : null}
                            </>
                          )}

                          {step.key === "conversao" && (
                            <>
                              {prospect.status === "CONVERTIDO" ? (
                                <div className="space-y-2">
                                  <p className="text-sm text-green-600 dark:text-green-400">
                                    Prospect convertido em cliente com sucesso!
                                  </p>
                                  {clienteVinculado && (
                                    <Button variant="outline" size="sm" asChild>
                                      <Link href={`/clientes/${clienteVinculado.id}`}>
                                        <Building2 className="mr-2 h-4 w-4" />
                                        Acessar Cliente
                                      </Link>
                                    </Button>
                                  )}
                                </div>
                              ) : (
                                prospect.cobrancaStatus === "PAGA" && (
                                  <Can permissao="comercial.converter">
                                    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        Converter Prospect em Cliente
                                      </p>
                                      <p className="text-xs text-zinc-500">
                                        Ao converter, será criado um cliente, um processo com as solicitações do
                                        template escolhido e uma conta de acesso para o cliente.
                                      </p>

                                      <div className="space-y-3">
                                        <div className="space-y-2">
                                          <Label htmlFor="templateProcesso">Template de Processo</Label>
                                          <Select
                                            value={templateProcesso}
                                            onValueChange={setTemplateProcesso}
                                          >
                                            <SelectTrigger id="templateProcesso">
                                              <SelectValue placeholder="Selecione um template" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {TEMPLATES.map((t) => (
                                                <SelectItem key={t} value={t}>
                                                  {t}
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="space-y-2">
                                          <Label htmlFor="responsavelProcesso">Responsável pelo Processo</Label>
                                          <Select
                                            value={responsavelProcesso}
                                            onValueChange={setResponsavelProcesso}
                                          >
                                            <SelectTrigger id="responsavelProcesso">
                                              <SelectValue placeholder="Selecione um responsável" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {membros.map((m) => (
                                                <SelectItem key={m.id} value={m.id}>
                                                  {m.nome}
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <Button
                                          disabled={
                                            !templateProcesso || !responsavelProcesso || isConverting
                                          }
                                          onClick={handleConverterEmCliente}
                                        >
                                          {isConverting ? (
                                            <>
                                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                              Convertendo...
                                            </>
                                          ) : (
                                            <>
                                              <CheckCircle2 className="mr-2 h-4 w-4" />
                                              Converter em Cliente
                                            </>
                                          )}
                                        </Button>

                                        {conversionMessage && (
                                          <p className="text-sm text-green-600 dark:text-green-400">
                                            {conversionMessage}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </Can>
                                )
                              )}
                            </>
                          )}

                          {/* Show message for PERDIDO */}
                          {step.key === "proposta" &&
                            prospect.status === "PERDIDO" &&
                            !prospect.proposta && (
                              <p className="text-sm text-zinc-500">
                                Prospect marcado como perdido antes do envio da proposta.
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
