"use client"

import Link from "next/link"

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

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Fluxio</CardTitle>
          <CardDescription>Entre no seu escritório</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" placeholder="seu@email.com" />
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
            <Input id="password" type="password" placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full">
            Entrar
          </Button>
        </CardContent>
        <CardFooter className="flex-col space-y-4">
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
        </CardFooter>
      </Card>
    </div>
  )
}
