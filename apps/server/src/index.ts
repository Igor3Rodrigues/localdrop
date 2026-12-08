import { z } from 'zod';
import { APP_NAME, APP_VERSION, DEFAULT_PORT } from '@localdrop/shared';
import { buildApp } from './app.js';

const env = z
  .object({
    LOCALDROP_HOST: z.string().min(1).default('0.0.0.0'),
    LOCALDROP_PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT),
  })
  .parse(process.env);

const app = await buildApp({ logger: true });

const shutdown = async (): Promise<void> => {
  await app.close();
  process.exit(0);
};
process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

try {
  await app.listen({ host: env.LOCALDROP_HOST, port: env.LOCALDROP_PORT });
  app.log.info(`${APP_NAME} ${APP_VERSION} listening on port ${env.LOCALDROP_PORT}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
