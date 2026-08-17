import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'

// What error boundaries do NOT catch:
//   - event handlers (errors there never reach a boundary)
//   - async code (setTimeout, requestAnimationFrame, promise rejections)
//   - server-side rendering
//   - errors thrown in the boundary component itself
// For those you need explicit try/catch or .catch() handling.

export class ErrorBoundary extends Component {
  state = { hasError: false, message: '' }

  // Pure: computes next state from the error, no side effects allowed here.
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong' }
  }

  componentDidCatch(error, info) {
    // Side effects belong here: log the error and the component stack.
    console.error(`[ErrorBoundary] ${this.props.name || 'subtree'}`, error)
    if (info?.componentStack) {
      console.error(`[ErrorBoundary] component stack:\n${info.componentStack}`)
    }
  }

  reset = () => this.setState({ hasError: false, message: '' })

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-destructive/50 p-6 text-center"
        >
          <AlertTriangle className="size-5 text-destructive" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {this.props.name || 'This section'} crashed
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{this.state.message}</p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={this.reset}>
            Try again
          </Button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
