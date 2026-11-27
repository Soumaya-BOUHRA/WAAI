import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import User from '../src/models/User.js';

const emailSchema = z.string().trim().toLowerCase().email();

export function parseArgs(argv) {
  const args = argv.slice(2);
  const email = args.find((arg) => !arg.startsWith('--')) || '';
  const roleArg = args.find((arg) => arg.startsWith('--role='));
  const role = roleArg ? roleArg.split('=')[1] : 'admin';
  return { email, role };
}

export async function promoteUser(email, role = 'admin') {
  const parsedEmail = emailSchema.safeParse(email);
  if (!parsedEmail.success) {
    throw new Error('Email invalide. Usage : npm run make:admin -- email@exemple.com [--role=moderator]');
  }

  if (!['moderator', 'admin'].includes(role)) {
    throw new Error('Rôle invalide. Valeurs acceptées : moderator, admin.');
  }

  const user = await User.findOneAndUpdate(
    { email: parsedEmail.data },
    { $set: { role } },
    { new: true },
  );

  if (!user) {
    throw new Error(
      'Aucun compte avec cet email. Crée d’abord le compte via POST /api/auth/register.',
    );
  }

  return { email: user.email, role: user.role };
}

const isDirectRun =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const { email, role } = parseArgs(process.argv);

  if (!email) {
    console.error(
      'Usage : npm run make:admin -- email@exemple.com [--role=moderator|admin]',
    );
    process.exitCode = 1;
  } else {
    const { connectDB, disconnectDB } = await import('../src/config/db.js');
    const mongoose = (await import('mongoose')).default;

    try {
      await connectDB();
      const result = await promoteUser(email, role);
      console.log(`[WAAI] ${result.email} a maintenant le rôle « ${result.role} ».`);
    } catch (error) {
      console.error('[WAAI]', error.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB().catch(() => {});
      await mongoose.connection.close().catch(() => {});
    }
  }
}
