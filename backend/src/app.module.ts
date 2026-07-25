import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateEnv } from './config/env.validation';
import { InitSchema1737000000000 } from './database/migrations/1737000000000-init-schema';
import { GeocodingModule } from './geocoding/geocoding.module';
import { SeedModule } from './seed/seed.module';
import { Spot } from './spots/spot.entity';
import { SpotsModule } from './spots/spots.module';

const GEOCODE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    CacheModule.register({ isGlobal: true, ttl: GEOCODE_CACHE_TTL_MS }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities: [Spot],
        migrations: [InitSchema1737000000000],
        migrationsRun: true,
        synchronize: false,
      }),
    }),
    SpotsModule,
    GeocodingModule,
    SeedModule,
  ],
})
export class AppModule {}
