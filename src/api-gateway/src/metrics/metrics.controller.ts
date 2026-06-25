import { Controller, Get, Res } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { MetricsService } from './metrics.service';

@Public()
@Controller()
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('metrics')
  async getMetrics(@Res() res: any) {
    res.setHeader('Content-Type', this.metricsService.contentType);
    return res.send(await this.metricsService.getMetrics());
  }
}
