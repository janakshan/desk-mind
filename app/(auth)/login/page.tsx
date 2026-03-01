import { Brain } from 'lucide-react'
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-8 w-8 text-primary" />
            <span className="font-bold text-2xl">DeskMind</span>
          </div>
          <p className="text-muted-foreground text-sm">Sign in to your account</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
