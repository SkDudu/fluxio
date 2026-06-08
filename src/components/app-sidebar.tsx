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
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

const NAV_ITEMS = [
  { label: "Caixa de Entrada", href: "/dashboard", icon: LayoutDashboard },
  { label: "Solicitações", href: "/solicitacoes", icon: FileText },
  { label: "Processos", href: "/processos", icon: GitBranch },
  { label: "Clientes", href: "/clientes", icon: Building2 },
  { label: "Documentos", href: "/documentos", icon: FolderOpen },
  { label: "Financeiro", href: "/financeiro", icon: DollarSign },
  { label: "Equipe", href: "/equipe", icon: Users },
  { label: "Configurações", href: "/configuracoes", icon: Settings },
]

interface AppSidebarProps {
  currentPath?: string
}

export function AppSidebar({ currentPath = "" }: AppSidebarProps) {
  return (
    <aside className="hidden md:flex h-screen w-60 flex-col border-r border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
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
          {NAV_ITEMS.map((item) => {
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
    </aside>
  )
}
