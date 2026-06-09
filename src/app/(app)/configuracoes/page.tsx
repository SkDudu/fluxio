"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Edit, Trash2, Upload, Wifi, Database, Mail, MessageSquare, Plus } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusIndicator } from "@/components/status-badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/auth-context"
import { getUsers, adicionarMembro, removerUsuario } from "@/lib/auth-service"
import { PERFIL_LABEL } from "@/lib/permissions"
import type { Perfil } from "@/types"

const templatesMock = [
  { id: "t1", nome: "Abertura de Empresa" },
  { id: "t2", nome: "Alteração Contratual" },
  { id: "t3", nome: "Imposto de Renda PF" },
  { id: "t4", nome: "Imposto de Renda PJ" },
  { id: "t5", nome: "Encerramento de Empresa" },
]

const integracoesMock = [
  {
    id: "i1",
    nome: "Receita Federal",
    descricao: "Consultas CNPJ e CPF",
    icon: Wifi,
    disponivel: true,
  },
  {
    id: "i2",
    nome: "API Bancária",
    descricao: "Extratos e boletos",
    icon: Database,
    disponivel: true,
  },
  {
    id: "i3",
    nome: "E-mail Corporativo",
    descricao: "Envio automático de notificações",
    icon: Mail,
    disponivel: false,
  },
  {
    id: "i4",
    nome: "WhatsApp",
    descricao: "Notificações e lembretes",
    icon: MessageSquare,
    disponivel: false,
  },
]

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function ConfiguracoesPage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState("empresa")

  useEffect(() => {
    if (!isLoading && !pode("configuracoes.acessoTotal")) {
      router.push("/dashboard")
    }
  }, [isLoading, pode, router])

  if (!pode("configuracoes.acessoTotal")) return null

  const [membrosConfig, setMembrosConfig] = useState(
    getUsers().filter((m: any) => m.perfil !== "CLIENT")
  )

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [cargo, setCargo] = useState("")
  const [perfil, setPerfil] = useState<Perfil>("ANALYST")

  const PERFIS_EQUIPE: { value: Perfil; label: string }[] = [
    { value: "MANAGER", label: "Gestor" },
    { value: "ACCOUNTANT", label: "Contador" },
    { value: "ANALYST", label: "Analista" },
    { value: "VIEWER", label: "Visualizador" },
  ]

  const SUGESTOES_CARGO: Record<Perfil, string[]> = {
    OWNER: [],
    MANAGER: ["Gestor", "Supervisor", "Coordenador"],
    ACCOUNTANT: ["Contador", "Analista Fiscal", "Analista Contábil"],
    ANALYST: ["Analista DP", "Auxiliar Fiscal", "Auxiliar DP", "Assistente"],
    VIEWER: ["Estagiário", "Consultor Externo", "Auditor"],
    CLIENT: [],
  }

  function atualizarLista() {
    setMembrosConfig(getUsers().filter((m: any) => m.perfil !== "CLIENT"))
  }

  function handleConvidar(e: React.FormEvent) {
    e.preventDefault()
    if (!nome || !email || !senha || !cargo) return
    adicionarMembro({ nome, email, senha, cargo, perfil })
    setNome("")
    setEmail("")
    setSenha("")
    setCargo("")
    setPerfil("ANALYST")
    setDialogOpen(false)
    atualizarLista()
  }

  function handleRemover(id: string, nomeMembro: string) {
    if (!confirm(`Tem certeza que deseja remover ${nomeMembro}?`)) return
    removerUsuario(id)
    atualizarLista()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="Gerencie as configurações do escritório"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="empresa">Dados da Empresa</TabsTrigger>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="templates">Templates de Processo</TabsTrigger>
          <TabsTrigger value="integracoes">Integrações</TabsTrigger>
        </TabsList>

        {/* Dados da Empresa */}
        <TabsContent value="empresa" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Escritório</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome do Escritório</Label>
                <Input id="nome" defaultValue="Fluxio Contabilidade" />
              </div>
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <Button variant="outline" size="sm">
                      Escolher arquivo
                    </Button>
                    <p className="text-xs text-zinc-500">
                      PNG, JPG ou SVG. Máx 2MB.
                    </p>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="flex justify-end">
                <Button>Salvar Alterações</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usuários */}
        <TabsContent value="usuarios" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar Usuário
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Adicionar Usuário</DialogTitle>
                  <DialogDescription>
                    Crie um novo usuário para a equipe do escritório.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleConvidar} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cfg-nome">Nome completo</Label>
                    <Input
                      id="cfg-nome"
                      placeholder="Nome do usuário"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cfg-email">E-mail</Label>
                    <Input
                      id="cfg-email"
                      type="email"
                      placeholder="email@exemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cfg-senha">Senha</Label>
                    <Input
                      id="cfg-senha"
                      type="password"
                      placeholder="Senha de acesso"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cfg-perfil">Perfil</Label>
                      <Select value={perfil} onValueChange={setPerfil}>
                        <SelectTrigger id="cfg-perfil">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PERFIS_EQUIPE.map((p) => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cfg-cargo">Cargo</Label>
                      <Select value={cargo} onValueChange={setCargo}>
                        <SelectTrigger id="cfg-cargo">
                          <SelectValue placeholder="Selecionar" />
                        </SelectTrigger>
                        <SelectContent>
                          {SUGESTOES_CARGO[perfil]?.map((sug) => (
                            <SelectItem key={sug} value={sug}>
                              {sug}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">Adicionar</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {membrosConfig.map((membro: any) => (
            <Card key={membro.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>{getInitials(membro.nome)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{membro.nome}</span>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {PERFIL_LABEL[membro.perfil]}
                      </span>
                      <StatusIndicator status={membro.status} />
                    </div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {membro.email} &middot; {membro.cargo}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/equipe/${membro.id}`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  {membro.perfil !== "OWNER" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                      onClick={() => handleRemover(membro.id, membro.nome)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Templates de Processo */}
        <TabsContent value="templates" className="space-y-4">
          {templatesMock.map((tmpl) => (
            <Card key={tmpl.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border bg-zinc-50 text-sm font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                    {tmpl.nome.charAt(0)}
                  </div>
                  <span className="font-medium">{tmpl.nome}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Integrações */}
        <TabsContent value="integracoes" className="grid gap-4 sm:grid-cols-2">
          {integracoesMock.map((int) => (
            <Card
              key={int.id}
              className={!int.disponivel ? "opacity-60" : undefined}
            >
              <CardContent className="flex items-start gap-4 p-6">
                <div className="rounded-lg border bg-zinc-50 p-2 dark:bg-zinc-900">
                  <int.icon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{int.nome}</h3>
                    {!int.disponivel && (
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800">
                        Em breve
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {int.descricao}
                  </p>
                </div>
                {int.disponivel && (
                  <Button variant="outline" size="sm">
                    Conectar
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
