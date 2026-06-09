"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { getUsers, adicionarMembro, removerUsuario } from "@/lib/auth-service"
import { PERFIL_LABEL } from "@/lib/permissions"
import type { Perfil } from "@/types"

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

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function EquipePage() {
  const router = useRouter()
  const { pode, isLoading } = useAuth()
  const [membros, setMembros] = useState(getUsers().filter((m) => m.perfil !== "CLIENT"))
  const [dialogOpen, setDialogOpen] = useState(false)

  // Form state
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [cargo, setCargo] = useState("")
  const [perfil, setPerfil] = useState<Perfil>("ANALYST")

  useEffect(() => {
    if (!isLoading && !pode("equipe.visualizar")) {
      router.push("/dashboard")
    }
  }, [isLoading, pode, router])

  if (isLoading) return null
  if (!pode("equipe.visualizar")) return null

  function atualizarLista() {
    setMembros(getUsers().filter((m) => m.perfil !== "CLIENT"))
  }

  function handlePerfilChange(value: string) {
    const p = value as Perfil
    setPerfil(p)

    // Sugere cargo baseado no perfil selecionado
    if (SUGESTOES_CARGO[p]?.length > 0 && !cargo) {
      setCargo(SUGESTOES_CARGO[p][0])
    }
  }

  function handleConvidar(e: React.FormEvent) {
    e.preventDefault()
    if (!nome || !email || !senha || !cargo) return

    adicionarMembro({ nome, email, senha, cargo, perfil })

    // Limpa form
    setNome("")
    setEmail("")
    setSenha("")
    setCargo("")
    setPerfil("ANALYST")
    setDialogOpen(false)

    atualizarLista()
  }

  function handleRemover(id: string, nomeMembro: string) {
    if (!confirm(`Tem certeza que deseja remover ${nomeMembro} da equipe?`)) return
    removerUsuario(id)
    atualizarLista()
  }

  const podeConvidar = pode("equipe.convidar")
  const podeRemover = pode("equipe.remover")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipe"
        description="Gerencie os usuários do escritório"
        actions={
          podeConvidar && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Convidar Membro
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Convidar Membro</DialogTitle>
                  <DialogDescription>
                    Adicione um novo membro à equipe do escritório.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleConvidar} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome completo</Label>
                    <Input
                      id="nome"
                      placeholder="Nome do membro"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@exemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="senha">Senha de acesso</Label>
                    <Input
                      id="senha"
                      type="password"
                      placeholder="Senha temporária"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="perfil">Perfil de acesso</Label>
                      <Select value={perfil} onValueChange={handlePerfilChange}>
                        <SelectTrigger id="perfil">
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
                      <Label htmlFor="cargo">Cargo</Label>
                      <Select value={cargo} onValueChange={setCargo}>
                        <SelectTrigger id="cargo">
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
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit">Convidar</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )
        }
      />
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead className="hidden md:table-cell">E-mail</TableHead>
              <TableHead className="hidden sm:table-cell">Cargo</TableHead>
              <TableHead className="hidden lg:table-cell">Solicitações</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {membros.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-zinc-500">
                  Nenhum membro na equipe. Clique em &quot;Convidar Membro&quot; para adicionar.
                </TableCell>
              </TableRow>
            ) : (
              membros.map((membro) => (
                <TableRow key={membro.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(membro.nome)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <span className="font-medium">{membro.nome}</span>
                        <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          {PERFIL_LABEL[membro.perfil]}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-zinc-500 md:table-cell">
                    {membro.email}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{membro.cargo}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {membro.solicitacoesAtribuidas}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusIndicator status={membro.status} />
                      <span className="text-sm">
                        {membro.status === "ATIVO" ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/equipe/${membro.id}`}>Ver</Link>
                      </Button>
                      {podeRemover && membro.perfil !== "OWNER" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                          onClick={() => handleRemover(membro.id, membro.nome)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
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
