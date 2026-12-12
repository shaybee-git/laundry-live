import { Inject, Injectable } from '@nestjs/common';
import { API_ENV, type ApiEnv } from '../../config/env.js';

export interface HealthStatus {
  status: 'ok';
  env: ApiEnv['APP_ENV'];
  uptimeSeconds: number;
}

@Injectable()
export class HealthService {
  constructor(@Inject(API_ENV) private readonly env: ApiEnv) {}

  status(): HealthStatus {
    return { status: 'ok', env: this.env.APP_ENV, uptimeSeconds: Math.round(process.uptime()) };
  }
}
