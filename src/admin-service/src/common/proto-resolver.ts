import { existsSync } from 'fs';
import { join } from 'path';

export function resolveProtoPath(protoFile: string): string {
  const candidates = [
    join(__dirname, '..', '..', '..', 'protobufs', protoFile),
    join(__dirname, 'proto', protoFile),
    join(__dirname, '..', 'proto', protoFile),
    join('/app', 'dist', 'proto', protoFile)
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(`Proto file not found: ${protoFile}. Searched: ${candidates.join(', ')}`);
}
