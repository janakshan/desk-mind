import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import Resend from 'next-auth/providers/resend'
import { Resend as ResendClient } from 'resend'

const googleClientId = process.env.AUTH_GOOGLE_ID
const googleClientSecret = process.env.AUTH_GOOGLE_SECRET
const resendApiKey = process.env.RESEND_API_KEY

const hasGoogleProvider =
  !!googleClientId &&
  !!googleClientSecret &&
  !googleClientId.startsWith('placeholder') &&
  !googleClientSecret.startsWith('placeholder')

const hasResendApiKey =
  !!resendApiKey && !resendApiKey.startsWith('placeholder')

// Always use a custom sendVerificationRequest so we can fall back to console
// logging when the sending domain isn't verified (common in dev/staging).
const resendProvider = Resend({
  apiKey: hasResendApiKey ? resendApiKey! : 'placeholder',
  from: 'noreply@deskmind.app',
  async sendVerificationRequest({ identifier, url }) {
    if (!hasResendApiKey) {
      console.log(`[DeskMind] Magic link for ${identifier}: ${url}`)
      return
    }
    try {
      const client = new ResendClient(resendApiKey!)
      // onboarding@resend.dev works without domain verification (Resend's test sender)
      const from = process.env.AUTH_EMAIL_FROM ?? 'onboarding@resend.dev'
      const { error } = await client.emails.send({
        from,
        to: identifier,
        subject: 'Sign in to DeskMind',
        html: `<p>Click the link below to sign in to DeskMind:</p><p><a href="${url}">${url}</a></p><p>This link expires in 10 minutes.</p>`,
      })
      if (error) {
        console.error('[DeskMind] Resend error:', error)
        console.log(`[DeskMind] Fallback magic link for ${identifier}: ${url}`)
      }
    } catch (err) {
      console.error('[DeskMind] Failed to send magic link email:', err)
      console.log(`[DeskMind] Fallback magic link for ${identifier}: ${url}`)
    }
  },
})

const providers = [
  ...(hasGoogleProvider
    ? [
        Google({
          clientId: googleClientId!,
          clientSecret: googleClientSecret!,
          allowDangerousEmailAccountLinking: true,
        }),
      ]
    : []),
  resendProvider,
]

export const authConfig = {
  providers,
  pages: {
    signIn: '/login',
  },
} satisfies NextAuthConfig
