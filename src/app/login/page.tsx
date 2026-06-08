"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { AlertCircle } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro("")
    setLoading(true)

    if (!email || !senha) {
      setErro("Preencha todos os campos.")
      setLoading(false)
      return
    }

    const ok = login(email, senha)
    if (ok) {
      router.push("/dashboard")
    } else {
      setErro("E-mail ou senha inválidos.")
      setLoading(false)
    }
  }

  function preencherMock(email: string, senha: string) {
    setEmail(email)
    setSenha(senha)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Fluxio</CardTitle>
          <CardDescription>Entre no seu escritório</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {erro && (
              <div className="flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{erro}</span>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link
                  href="/login/recover"
                  className="text-xs text-zinc-500 underline-offset-4 hover:text-zinc-700 hover:underline"
                >
                  Esqueci minha senha
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </CardContent>
        </form>
        <CardFooter className="flex-col space-y-3">
          <Separator />
          <p className="text-center text-sm text-zinc-500">
            Não tem uma conta?{" "}
            <Link
              href="/cadastro"
              className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
            >
              Criar conta
            </Link>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="text-xs text-zinc-400">Testar como:</span>
            <button
              type="button"
              onClick={() => preencherMock("carlos@escritorio.com", "Dev1234@")}
              className="text-xs text-blue-600 hover:underline"
            >
              Carlos
            </button>
            <button
              type="button"
              onClick={() => preencherMock("ana@escritorio.com", "Dev1234@")}
              className="text-xs text-blue-600 hover:underline"
            >
              Ana
            </button>
            <button
              type="button"
              onClick={() => preencherMock("pedro@escritorio.com", "Dev1234@")}
              className="text-xs text-blue-600 hover:underline"
            >
              Pedro
            </button>
            <button
              type="button"
              onClick={() => preencherMock("marina@escritorio.com", "Dev1234@")}
              className="text-xs text-blue-600 hover:underline"
            >
              Marina
            </button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
