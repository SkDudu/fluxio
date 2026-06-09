"use client"

import { useAuth } from "@/contexts/auth-context"

interface CanProps {
  permissao: string
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function Can({ permissao, children, fallback = null }: CanProps) {
  const { pode } = useAuth()
  if (!pode(permissao)) return <>{fallback}</>
  return <>{children}</>
}
