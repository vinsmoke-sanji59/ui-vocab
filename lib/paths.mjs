import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_PATH = join(ROOT_DIR, 'data', 'terms.json');
export const PINYIN_PATH = join(ROOT_DIR, 'data', 'pinyin.json');
