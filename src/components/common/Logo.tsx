import { cn } from '../../utils/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-surface1 bg-surface0 font-mono text-base font-bold tracking-tighter text-mauve select-none',
        className,
      )}
    >
      {'{}'}
    </div>
  )
}
