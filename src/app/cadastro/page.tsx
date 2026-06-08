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
import { AlertCircle } from "lucide-react"

export default function CadastroPage() {
  const router = useRouter()
  const { cadastrar } = useAuth()
  const [form, setForm] = useState({
    escritorio: "",
    responsavel: "",
    email: "",
    senha: "",
  })
  const [erro, setErro] = useState("")
  const [loading, setLoading] = useState(false)

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro("")

    if (!form.escritorio || !form.responsavel || !form.email || !form.senha) {
      setErro("Preencha todos os campos.")
      return
    }

    if (form.senha.length < 6) {
      setErro("A senha deve ter no mínimo 6 caracteres.")
      return
    }

    setLoading(true)

    try {
      cadastrar(form)
      router.push("/dashboard")
    } catch {
      setErro("Erro ao criar conta. Tente novamente.")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Criar Conta</CardTitle>
          <CardDescription>Cadastre seu escritório</CardDescription>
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
              <Label htmlFor="escritorio">Nome do escritório</Label>
              <Input
                id="escritorio"
                placeholder="Ex: Contabilidade XYZ"
                value={form.escritorio}
                onChange={(e) => handleChange("escritorio", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="responsavel">Nome do responsável</Label>
              <Input
                id="responsavel"
                placeholder="Ex: João Silva"
                value={form.responsavel}
                onChange={(e) => handleChange("responsavel", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={form.senha}
                onChange={(e) => handleChange("senha", e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Criando..." : "Criar Conta"}
            </Button>
          </CardContent>
        </form>
        <CardFooter className="justify-center">
          <p className="text-center text-sm text-zinc-500">
            Já tem conta?{" "}
            <Link
              href="/login"
              className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-50"
            >
              Faça login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
