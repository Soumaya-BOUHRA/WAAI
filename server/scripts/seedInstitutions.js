import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Institution from '../src/models/Institution.js';

const here = dirname(fileURLToPath(import.meta.url));
const contentDir = resolve(here, '../content/institutions');

export async function loadInstitutionFiles() {
  const files = (await readdir(contentDir))
    .filter((file) => file.endsWith('.json'))
    .sort();

  const documents = [];
  for (const file of files) {
    const raw = await readFile(resolve(contentDir, file), 'utf8');
    const document = JSON.parse(raw);
    documents.push(document);
  }

  return documents;
}

export async function seedInstitutions({
  update = false,
  log = console.log,
} = {}) {
  const documents = await loadInstitutionFiles();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const document of documents) {
    const existing = await Institution.findOne({ slug: document.slug }).lean();

    if (existing && !update) {
      skipped += 1;
      continue;
    }

    if (existing) {
      await Institution.updateOne({ slug: document.slug }, { $set: document });
      updated += 1;
    } else {
      await Institution.create(document);
      inserted += 1;
    }
  }

  const total = await Institution.countDocuments();

  log(
    `[WAAI] Institutions : ${inserted} créée(s), ${updated} mise(s) à jour, ${skipped} déjà présente(s), ${total} fiche(s) en base.`,
  );

  return { inserted, updated, skipped, total, files: documents.length };
}

const isDirectRun =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const { connectDB, disconnectDB } = await import('../src/config/db.js');
  const mongoose = (await import('mongoose')).default;

  try {
    await connectDB();
    await seedInstitutions({ update: process.argv.includes('--update') });
  } catch (error) {
    console.error('[WAAI] Échec du seed des institutions :', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
    await mongoose.connection.close().catch(() => {});
  }
}
