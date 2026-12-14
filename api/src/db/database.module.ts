import { Global, Logger, Module } from '@nestjs/common';
import { Pool } from 'pg';

@Global()
@Module({
  providers: [
    {
      provide: Pool,
      useFactory: () => {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        // Sin este listener, una conexión inactiva que corta Neon tira la API
        pool.on('error', (error) =>
          new Logger('Database').error(`Idle client error: ${error.message}`),
        );
        return pool;
      },
    },
  ],
  exports: [Pool],
})
export class DatabaseModule {}
