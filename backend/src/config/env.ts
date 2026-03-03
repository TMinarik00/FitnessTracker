import dotenv from 'dotenv';
dotenv.config();  // ← This loads the .env file above

export const config = {
  port: process.env.PORT || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-this',
  jwtExpiresIn: '7d',
};