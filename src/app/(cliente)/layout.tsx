"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LogOut, Home, MessageSquare, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isLoading, logout } = useAuth()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
    if (!isLoading && user && user.perfil !== "CLIENT") {
      router.push("/dashboard")
    }
  }, [isLoading, user, router])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-50" />
      </div>
    )
  }

  if (!user || user.perfil !== "CLIENT") {
    return null
  }

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const navLinks = [
    { href: "/minha-conta", label: "Início", icon: Home },
    { href: "/minha-conta/mensagens", label: "Mensagens", icon: MessageSquare },
  ]

  const isActive = (href: string) => {
    if (href === "/minha-conta") return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/minha-conta" className="flex items-center gap-2 font-semibold text-lg">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-zinc-50 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900">
              F
            </div>
            Fluxio
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "gap-2",
                    isActive(link.href) && "bg-zinc-100 dark:bg-zinc-800"
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Button>
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.nome}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-1 h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
        {/* Mobile nav */}
        <div className="flex sm:hidden border-t border-zinc-200 dark:border-zinc-800">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium",
                isActive(link.href)
                  ? "text-zinc-900 dark:text-zinc-50"
                  : "text-zinc-400 dark:text-zinc-500"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6">
          {children}
        </div>
      </main>
      <footer className="border-t border-zinc-200 py-4 text-center text-xs text-zinc-400 dark:border-zinc-800">
        &copy; {new Date().getFullYear()} Fluxio. Todos os direitos reservados.
      </footer>
    </div>
  )
}
