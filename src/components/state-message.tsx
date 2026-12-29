import { Button } from '@/components/ui/button'

export function StateMessage({ title, description, onRetry, children }: {
  title: string
  description?: string
  onRetry?: () => void
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center" role={onRetry ? 'alert' : 'status'}>
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="text-muted-foreground">{description}</p>}
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      )}
      {children}
    </div>
  )
}
