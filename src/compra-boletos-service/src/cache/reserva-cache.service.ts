import { Injectable, OnModuleInit } from '@nestjs/common';

export interface ReservaCacheData {
  reservaId: string;
  usuarioId: string;
  funcionId: string;
  salaId: string;
  asientos: string[];
  expiraEn: string;
  estado: string;
}

interface CacheEntry {
  data: ReservaCacheData;
  expiresAt: number;
}

@Injectable()
export class ReservaCacheService implements OnModuleInit {
  private cache = new Map<string, CacheEntry>();
  private readonly TTL = 600_000;

  onModuleInit() {
    setInterval(() => this.cleanup(), 60_000).unref();
  }

  save(reservaId: string, data: ReservaCacheData) {
    this.cache.set(reservaId, { data, expiresAt: Date.now() + this.TTL });
  }

  get(reservaId: string): ReservaCacheData | null {
    const entry = this.cache.get(reservaId);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.cache.delete(reservaId);
      return null;
    }
    return entry.data;
  }

  delete(reservaId: string) {
    this.cache.delete(reservaId);
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (entry.expiresAt < now) this.cache.delete(key);
    }
  }
}
