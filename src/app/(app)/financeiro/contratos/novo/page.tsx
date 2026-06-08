"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

export default function NovoContratoPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo Contrato"
        description="Preencha os dados para criar um novo contrato"
      />

      <Card>
        <CardHeader>
          <CardTitle>Dados do Contrato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cliente">Cliente</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="c1">Tech Solutions Ltda</SelectItem>
                <SelectItem value="c2">Comércio Brasil Eireli</SelectItem>
                <SelectItem value="c3">Indústria Nacional S.A.</SelectItem>
                <SelectItem value="c5">Construtora Nova Era</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="valor">Valor Mensal</Label>
            <Input id="valor" type="number" step="0.01" placeholder="0,00" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="inicio">Data de Início</Label>
              <Input id="inicio" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fim">Data de Término</Label>
              <Input id="fim" type="date" />
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" asChild>
              <Link href="/financeiro/contratos">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Cancelar
              </Link>
            </Button>
            <Button>Criar Contrato</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
