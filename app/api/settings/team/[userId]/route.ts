import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { isAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'
import { NextResponse } from 'next/server'

export async function PATCH(req: Request, { params }: { params: { userId: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isAdmin(session.user.role as Role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { role } = await req.json()
  const user = await db.user.update({
    where: { id: params.userId },
    data: { role },
  })

  return NextResponse.json(user)
}
