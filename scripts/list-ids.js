import { HAIRSTYLES } from '../src/data/hairstyles.js';
for (const h of HAIRSTYLES) console.log(`${h.id.padEnd(34)} ${h.name}  [${h.categories.join(', ')}]`);
console.log(`\n${HAIRSTYLES.length} hairstyles`);
