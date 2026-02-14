import { Inngest } from 'inngest';

export const inngest = new Inngest({ 
  id: 'reimagine',
  eventKey: process.env.INNGEST_EVENT_KEY,
});
