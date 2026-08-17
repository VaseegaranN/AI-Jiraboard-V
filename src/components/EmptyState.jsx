import { cn } from '@/lib/utils'

// Never leave a blank area: this is the single empty-state used across the
// board, individual columns, the list, history and search results.
export function EmptyState({ icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-8 text-center',
        className,
      )}
    >
      {icon && <div className="text-muted-foreground" aria-hidden>{icon}</div>}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-sm text-xs text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}

export default EmptyState
