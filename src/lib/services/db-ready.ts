import 'server-only'
import { sql } from 'drizzle-orm'
import { db } from '@/db/client'

/**
 * Whether the schema has been created yet. Checked on the server, where the
 * real error is visible: in a production build Next redacts server errors
 * before they reach the client, so a client error boundary only ever sees a
 * digest and cannot tell a missing database from any other failure.
 */
export async function isDatabaseReady(): Promise<boolean> {
  try {
    await db.get(sql`select name from sqlite_master where type = 'table' and name = 'modules' limit 1`)
    const row = await db.get<{ n: number }>(sql`select count(*) as n from modules`)
    return row !== undefined && row !== null
  } catch {
    return false
  }
}
