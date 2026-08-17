import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'

export function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <Compass className="size-10 text-muted-foreground" aria-hidden />
      <p className="text-6xl font-bold tracking-tight text-gradient">404</p>
      <h1 className="text-xl font-semibold">This story fell off the board.</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The page you were looking for doesn&apos;t exist — or it was never added.
      </p>
      <Button asChild className="mt-2">
        <Link to="/">Back to the landing page</Link>
      </Button>
    </div>
  )
}

export default NotFound
