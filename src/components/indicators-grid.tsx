import { Card, CardContent } from "@/components/ui/card"

interface IndicatorCardProps {
  title: string
  value: string | number
  description?: string
  trend?: "up" | "down" | "neutral"
  icon?: React.ReactNode
}

export function IndicatorCard({ title, value, description, trend, icon }: IndicatorCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {description && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
            )}
          </div>
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {icon}
            </div>
          )}
        </div>
        {trend && (
          <div className="mt-3 flex items-center gap-1 text-xs">
            <span
              className={
                trend === "up"
                  ? "text-green-600"
                  : trend === "down"
                  ? "text-red-600"
                  : "text-zinc-500"
              }
            >
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
