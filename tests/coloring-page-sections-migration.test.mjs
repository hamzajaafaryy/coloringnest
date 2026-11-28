import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sectionColumns = [
  'meet_your_coloring_page',
  'what_youll_need',
  'fun_coloring_ideas',
  'learning_activity',
  'make_it_your_own',
  'printing_tips',
];

test('all coloring page guide columns are added idempotently', async () => {
  const migration = await readFile(new URL('../migrations/20261128_coloring_page_sections.sql', import.meta.url), 'utf8');

  for (const column of sectionColumns) {
    assert.match(migration, new RegExp(`ADD COLUMN IF NOT EXISTS ${column}\\b`), `${column} must be added by the migration`);
  }
});

test('coloring page guide migration is transactional', async () => {
  const migration = await readFile(new URL('../migrations/20261128_coloring_page_sections.sql', import.meta.url), 'utf8');
  assert.match(migration, /^BEGIN;/);
  assert.match(migration.trim(), /COMMIT;$/);
});

test('manual migration runner targets the coloring page guide migration', async () => {
  const script = await readFile(new URL('../scripts/migrate-coloring-page-sections.mjs', import.meta.url), 'utf8');
  assert.ok(script.includes('../migrations/20261128_coloring_page_sections.sql'));
});
