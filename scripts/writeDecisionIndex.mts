import { writeFileSync } from 'node:fs';
import { createIndex, INDEX_PATH } from './decisionIndex.mts';

writeFileSync(INDEX_PATH, createIndex());
console.log('updated docs/decisions/README.md');
