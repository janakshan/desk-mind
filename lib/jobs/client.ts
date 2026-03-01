import { Inngest } from 'inngest'

export const inngest = new Inngest({
  id: 'deskmind',
  name: 'DeskMind',
  eventKey: process.env.INNGEST_EVENT_KEY,
})
