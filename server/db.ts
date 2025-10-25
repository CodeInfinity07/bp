import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from "@shared/schema";

export const pool = mysql.createPool({
  host: '94.72.106.77',
  user: 'betpro_user',
  password: 'THEDEEBEE@123!@#',
  database: 'bet_pro',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export const db = drizzle(pool, { schema, mode: 'default' });
