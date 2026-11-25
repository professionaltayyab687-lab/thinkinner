// Grants a role to an existing user, e.g. to create the first platform admin:
//   npm run grant-role -- someone@example.com platform_admin
// Uses the service client (secret key from .env). Run it only from a trusted machine.
import { z } from 'zod';
import { grantRoleByEmail } from '../src/modules/users/index.js';
import { ROLES } from '../src/shared/constants/roles.js';
import { AppError } from '../src/shared/errors/app-error.js';
import { logger } from '../src/shared/logger/logger.js';

const argsSchema = z.tuple([z.email(), z.enum(ROLES)]);

async function main(): Promise<void> {
  const args = argsSchema.safeParse(process.argv.slice(2));
  if (!args.success) {
    logger.error(`Usage: npm run grant-role -- <email> <role>  (roles: ${ROLES.join(', ')})`);
    process.exitCode = 1;
    return;
  }

  const [email, role] = args.data;
  try {
    const { userId } = await grantRoleByEmail(email, role);
    logger.info({ userId, role }, 'Role granted');
  } catch (error: unknown) {
    if (error instanceof AppError && error.status === 404) {
      logger.error('No user with this email. The user must sign up first.');
    } else {
      logger.error({ err: error }, 'Granting the role failed');
    }
    process.exitCode = 1;
  }
}

await main();
