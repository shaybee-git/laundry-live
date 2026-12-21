import { Test } from '@nestjs/testing';
import { API_ENV, loadEnv } from '../../config/env.js';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  it('reports ok with the app environment', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService, { provide: API_ENV, useValue: loadEnv({ APP_ENV: 'staging' }) }],
    }).compile();

    const result = moduleRef.get(HealthController).check();
    expect(result).toMatchObject({ status: 'ok', env: 'staging' });
    expect(Number.isInteger(result.uptimeSeconds)).toBe(true);
  });
});
