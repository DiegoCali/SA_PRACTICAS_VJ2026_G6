import { Injectable } from '@nestjs/common';
import { collectDefaultMetrics, Counter, Histogram, Registry } from 'prom-client';

const registry = new Registry();
let defaultMetricsEnabled = false;

@Injectable()
export class MetricsService {
  private readonly ticketValidationCounter: Counter<'method' | 'result'>;
  private readonly ticketValidationDuration: Histogram<'method' | 'result'>;

  constructor() {
    if (!defaultMetricsEnabled) {
      collectDefaultMetrics({ prefix: 'filmstars_', register: registry });
      defaultMetricsEnabled = true;
    }

    this.ticketValidationCounter = this.getOrCreateCounter();
    this.ticketValidationDuration = this.getOrCreateHistogram();
  }

  get contentType(): string {
    return registry.contentType;
  }

  async getMetrics(): Promise<string> {
    return registry.metrics();
  }

  recordTicketValidation(method: 'id' | 'qr', result: string, durationSeconds: number) {
    const labels = { method, result };
    this.ticketValidationCounter.inc(labels);
    this.ticketValidationDuration.observe(labels, durationSeconds);
  }

  private getOrCreateCounter(): Counter<'method' | 'result'> {
    const existingMetric = registry.getSingleMetric('filmstars_ticket_validations_total');

    if (existingMetric) {
      return existingMetric as Counter<'method' | 'result'>;
    }

    return new Counter({
      name: 'filmstars_ticket_validations_total',
      help: 'Total de validaciones de boletos procesadas por el API Gateway',
      labelNames: ['method', 'result'],
      registers: [registry],
    });
  }

  private getOrCreateHistogram(): Histogram<'method' | 'result'> {
    const existingMetric = registry.getSingleMetric('filmstars_ticket_validation_duration_seconds');

    if (existingMetric) {
      return existingMetric as Histogram<'method' | 'result'>;
    }

    return new Histogram({
      name: 'filmstars_ticket_validation_duration_seconds',
      help: 'Duracion de las validaciones de boletos en segundos',
      labelNames: ['method', 'result'],
      buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5],
      registers: [registry],
    });
  }
}
