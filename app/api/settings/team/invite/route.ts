import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'
import { NextResponse } from 'next/server'
import { Resend } from 'resend'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!isAdmin(session.user.role as Role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { email, role } = await req.json() as { email?: string; role?: string }
  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
  }

  const inviteRole = (role && Object.values(Role).includes(role as Role))
    ? (role as Role)
    : Role.AGENT

  const organizationId = session.user.organizationId
  if (!organizationId) {
    return NextResponse.json({ error: 'No organization found' }, { status: 400 })
  }

  // Upsert a placeholder user so they belong to the org when they first sign in
  await db.user.upsert({
    where: { email },
    update: { organizationId, role: inviteRole },
    create: { email, organizationId, role: inviteRole },
  })

  const resendApiKey = process.env.RESEND_API_KEY
  const hasResend = resendApiKey && !resendApiKey.startsWith('placeholder')

  if (hasResend) {
    const resend = new Resend(resendApiKey)
    const appUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
    await resend.emails.send({
      from: 'noreply@deskmind.app',
      to: email,
      subject: "You've been invited to DeskMind",
      html: `
        <p>You've been invited to join DeskMind as <strong>${inviteRole}</strong>.</p>
        <p>Click the link below to sign in and accept your invitation:</p>
        <p><a href="${appUrl}/login">${appUrl}/login</a></p>
        <p>Sign in with this email address: <strong>${email}</strong></p>
      `,
    })
  } else {
    console.log(`[DeskMind] Invite for ${email} (role: ${inviteRole}) — no Resend key, skipping email`)
  }

  return NextResponse.json({ success: true })
}
