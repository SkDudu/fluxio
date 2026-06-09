"use client"

import Link from "next/link"
import {
  LayoutDashboard,
  FileText,
  GitBranch,
  Building2,
  FolderOpen,
  DollarSign,
  Users,
  Settings,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"
import { PERFIL_LABEL } from "@/lib/permissions"

const NAV_ITEMS = [
  { label: "Caixa de Entrada", href: "/dashboard", icon: LayoutDashboard, permissaoVisualizar: null },
  { label: "Solicitações", href: "/solicitacoes", icon: FileText, permissaoVisualizar: "solicitacoes.visualizar" },
  { label: "Processos", href: "/processos", icon: GitBranch, permissaoVisualizar: "processos.visualizar" },
  { label: "Comercial", href: "/comercial", icon: TrendingUp, permissaoVisualizar: "comercial.visualizar" },
  { label: "Clientes", href: "/clientes", icon: Building2, permissaoVisualizar: "clientes.visualizar" },
  { label: "Documentos", href: "/documentos", icon: FolderOpen, permissaoVisualizar: null },
  { label: "Financeiro", href: "/financeiro", icon: DollarSign, permissaoVisualizar: "financeiro.visualizar" },
  { label: "Equipe", href: "/equipe", icon: Users, permissaoVisualizar: "equipe.visualizar" },
  { label: "Configurações", href: "/configuracoes", icon: Settings, permissaoVisualizar: "configuracoes.acessoTotal" },
]

interface AppSidebarProps {
  currentPath?: string
}

export function AppSidebar({ currentPath = "" }: AppSidebarProps) {
  const { perfil, permissoes, pode } = useAuth()

  const filteredItems = NAV_ITEMS.filter((item) => {
    if (!item.permissaoVisualizar) return true
    return pode(item.permissaoVisualizar)
  })

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex h-14 items-center border-b border-zinc-200 px-6 dark:border-zinc-800">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-lg">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-zinc-50 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900">
            F
          </div>
          Fluxio
        </Link>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className="flex flex-col gap-1 px-3">
          {filteredItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 font-normal",
                    isActive && "bg-zinc-200 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>
      {perfil && (
        <div className="border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Perfil</span>
            <Badge variant="secondary" className="text-[10px] px-2 py-0 h-5">
              {PERFIL_LABEL[perfil]}
            </Badge>
          </div>
        </div>
      )}
    </aside>
  )
}
