import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    // Fixed values so importing env-validated modules works without a real .env.
    // dotenv does not override variables that are already set.
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      API_PUBLIC_URL: 'http://localhost:4000',
      CORS_ORIGINS: 'http://localhost:3000',
      SUPABASE_URL: 'http://localhost:54321',
      SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
      SUPABASE_SECRET_KEY: 'test-secret-key',
    },
  },
});
