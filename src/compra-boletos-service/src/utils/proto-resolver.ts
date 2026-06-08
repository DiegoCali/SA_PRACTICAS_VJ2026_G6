import { existsSync } from 'fs';
import { join } from 'path';

export function resolveProtoPath(protoFile: string): string {
  const candidates = [
    join(__dirname, '..', '..', '..', 'protobufs', protoFile),
    join(__dirname, 'proto', protoFile),
    join(__dirname, '..', 'proto', protoFile),
  ];

  for (const c of candidates) {
    if (existsSync(c)) return c;
  }

  throw new Error(`Proto not found: ${protoFile}. Searched: ${candidates.join(', ')}`);
}
