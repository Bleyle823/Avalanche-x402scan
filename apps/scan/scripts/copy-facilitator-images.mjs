import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, '../../packages/external/facilitators/images');
const dest = join(root, '../public');

if (!existsSync(src)) {
  process.exit(0);
}

mkdirSync(dest, { recursive: true });

for (const file of readdirSync(src)) {
  copyFileSync(join(src, file), join(dest, file));
}
