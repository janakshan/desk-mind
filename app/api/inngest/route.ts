import { serve } from 'inngest/next'
import { inngest } from '@/lib/jobs/client'
import { weeklyDigest } from '@/lib/jobs/weekly-digest'
import { batchEmbed } from '@/lib/jobs/batch-embed'
import { autoEscalate } from '@/lib/jobs/auto-escalate'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [weeklyDigest, batchEmbed, autoEscalate],
})
