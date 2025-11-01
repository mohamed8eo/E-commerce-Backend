import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const pg = neon(process.env.DATABASE_URL as string);

export const db = drizzle(pg, { schema });
