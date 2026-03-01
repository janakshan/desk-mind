import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { Role } from '@prisma/client'
import { db } from '@/lib/db'
import { authConfig } from '@/lib/auth.config'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token }) {
      if (!token.sub) return token

      const dbUser = await db.user.findUnique({
        where: { id: token.sub },
        select: { role: true, organizationId: true },
      })

      token.role = dbUser?.role ?? Role.AGENT
      token.organizationId = dbUser?.organizationId ?? null
      return token
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
        session.user.role = (token.role as Role) ?? Role.AGENT
        session.user.organizationId = (token.organizationId as string | null) ?? null
      }

      return session
    },
  },
})
