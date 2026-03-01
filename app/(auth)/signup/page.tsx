import Link from 'next/link'
import { Brain, Mail, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-full max-w-md px-4">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-8 w-8 text-primary" />
            <span className="font-bold text-2xl">DeskMind</span>
          </div>
          <p className="text-muted-foreground text-sm">AI-Powered Support Intelligence</p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-xl font-semibold">Getting started with DeskMind</h1>
              <p className="text-sm text-muted-foreground">
                DeskMind is invite-based. Your team admin sends you an invite link,
                or you can sign in directly with Google or a magic link.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex gap-3 items-start p-3 rounded-lg bg-muted/50">
                <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Received an invite email?</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Click the link in your email to sign in automatically — no password needed.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-start p-3 rounded-lg bg-muted/50">
                <Brain className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Have a Google account?</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Sign in with Google — your account will be linked to your organization automatically.
                  </p>
                </div>
              </div>
            </div>

            <Link href="/login" className="block">
              <Button className="w-full gap-2">
                Go to sign in <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <p className="text-center text-xs text-muted-foreground">
              No invite yet?{' '}
              <span className="font-medium">
                Ask your team admin to invite you from Settings → Team.
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
