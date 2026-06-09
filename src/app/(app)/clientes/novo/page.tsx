"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/lib/data-service"
import { getUsers } from "@/lib/auth-service"
import { addCliente } from "@/lib/data-store"
import { cadastrarCliente } from "@/lib/auth-service"
import { ArrowLeft, Building2 } from "lucide-react"

export default function NovoClientePage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const { clientes } = useData()
  const membros = getUsers().filter((m) => m.perfil !== "CLIENT")

  useEffect(() => {
    if (!isLoading && !pode("clientes.criar")) {
      router.push("/clientes")
    }
  }, [isLoading, pode, router])

  if (!pode("clientes.criar")) return null

  const [empresa, setEmpresa] = useState("")
  const [responsavelNome, setResponsavelNome] = useState("")
  const [responsavelId, setResponsavelId] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [senha, setSenha] = useState("")

  const responsavelSelecionado = responsavelId
    ? membros.find((m) => m.id === responsavelId)
    : null

  function handleCriarCliente() {
    if (!responsavelNome.trim() || !responsavelId || !email.trim()) return

    const clienteId = `c${Date.now()}`
    const nomeExibicao = empresa.trim() || responsavelNome.trim()

    const novoCliente: import("@/types").Cliente = {
      id: clienteId,
      nome: nomeExibicao,
      responsavel: { id: responsavelId, nome: responsavelSelecionado?.nome ?? "" },
      status: "ATIVO",
      qtdSolicitacoes: 0,
      createdAt: new Date().toISOString().split("T")[0],
      email: email.trim(),
      telefone: telefone.trim() || undefined,
    }

    addCliente(novoCliente)

    const senhaFinal = senha.trim() || "Cliente@123"
    cadastrarCliente({
      id: clienteId,
      nome: responsavelNome.trim(),
      email: email.trim(),
      senha: senhaFinal,
    })

    alert("Cliente cadastrado com sucesso! O cliente pode acessar o sistema com o e-mail informado.")
    router.push("/clientes")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo Cliente"
        description="Adicione um novo cliente ao escritório"
        actions={
          <Button variant="outline" asChild>
            <Link href="/clientes">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Link>
          </Button>
        }
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <Building2 className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div>
              <CardTitle>Informações do Cliente</CardTitle>
              <CardDescription>
                Preencha os dados cadastrais do novo cliente
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-2">
            <Label htmlFor="responsavelNome">
              Nome do Responsável <span className="text-red-500">*</span>
            </Label>
            <Input
              id="responsavelNome"
              placeholder="Nome da pessoa de contato"
              value={responsavelNome}
              onChange={(e) => setResponsavelNome(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="empresa">
              Empresa{" "}
              <span className="text-xs font-normal text-zinc-400">
                (opcional — preencha se já tiver razão social)
              </span>
            </Label>
            <Input
              id="empresa"
              placeholder="Razão social ou nome fantasia"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsavel">
              Responsável no Escritório <span className="text-red-500">*</span>
            </Label>
            <Select value={responsavelId} onValueChange={setResponsavelId}>
              <SelectTrigger id="responsavel">
                <SelectValue placeholder="Selecione um responsável" />
              </SelectTrigger>
              <SelectContent>
                {membros.map((membro) => (
                  <SelectItem key={membro.id} value={membro.id}>
                    {membro.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">
                E-mail <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="contato@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">
                Telefone{" "}
                <span className="text-xs font-normal text-zinc-400">
                  (opcional)
                </span>
              </Label>
              <Input
                id="telefone"
                placeholder="(11) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-medium">Acesso do Cliente</h4>
            <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
              O cliente poderá acessar o sistema para acompanhar solicitações e documentos.
            </p>
            <div className="space-y-2">
              <Label htmlFor="senha">
                Senha de Acesso{" "}
                <span className="text-xs font-normal text-zinc-400">
                  (deixe em branco para gerar automaticamente)
                </span>
              </Label>
              <Input
                id="senha"
                type="password"
                placeholder="Cliente@123"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
        <Separator />
        <CardFooter className="justify-between pt-6">
          <Button variant="outline" asChild>
            <Link href="/clientes">Cancelar</Link>
          </Button>
          <Button
            disabled={!responsavelNome || !responsavelId || !email}
            onClick={handleCriarCliente}
          >
            Criar Cliente
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
