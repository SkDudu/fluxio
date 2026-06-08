"use client"

import { useState } from "react"
import { Edit, Trash2, Upload, Wifi, Database, Mail, MessageSquare } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusIndicator } from "@/components/status-badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { membrosMock } from "@/lib/mock-data"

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
  const [activeTab, setActiveTab] = useState("empresa")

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
          {membrosMock.map((membro) => (
            <Card key={membro.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>{getInitials(membro.nome)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{membro.nome}</span>
                      <StatusIndicator status={membro.status} />
                    </div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {membro.email} &middot; {membro.cargo}
                    </p>
                  </div>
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
