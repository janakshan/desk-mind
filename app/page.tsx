import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Brain,
  Zap,
  BarChart3,
  Shield,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  CheckCircle,
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Classification',
    description: 'Automatically categorize, prioritize, and route tickets using GPT-4o structured output.',
  },
  {
    icon: MessageSquare,
    title: 'Smart Draft Replies',
    description: 'Generate context-aware reply drafts with streaming AI, backed by your knowledge base.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Analytics',
    description: 'Track resolution times, category trends, and team performance with rich charts.',
  },
  {
    icon: Zap,
    title: 'Background Automation',
    description: 'Auto-escalate stale tickets and receive weekly digest emails — hands free.',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    description: 'Fine-grained RBAC with Super Admin, Admin, Agent, and Viewer roles.',
  },
  {
    icon: TrendingUp,
    title: 'RAG Knowledge Base',
    description: 'Store articles as vector embeddings for semantic search and relevant context injection.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">DeskMind</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 py-24 text-center">
        <Badge variant="secondary" className="mb-4">AI-Powered Support Intelligence</Badge>
        <h1 className="text-5xl font-bold tracking-tight mb-6 max-w-3xl mx-auto">
          Resolve support tickets{' '}
          <span className="text-primary">10x faster</span> with AI
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          DeskMind automatically classifies tickets, drafts intelligent replies, and surfaces
          insights so your team can focus on what matters most.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Start for free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg">View demo</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Everything you need</h2>
        <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
          From ticket creation to resolution, DeskMind handles the heavy lifting.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border/50 hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <feature.icon className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to transform your support?</h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Join teams using DeskMind to resolve tickets faster and keep customers happy.
          </p>
          <div className="flex justify-center gap-6 mb-8 flex-wrap">
            {['No credit card required', 'Setup in 5 minutes', 'Cancel anytime'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 text-primary" />
                {item}
              </div>
            ))}
          </div>
          <Link href="/signup">
            <Button size="lg">Get started free</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span>DeskMind &copy; 2025</span>
          </div>
          <div className="flex gap-6">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Support</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
