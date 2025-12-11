import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { BadgeService } from '../services/badge.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const badgeService = app.get(BadgeService);

  try {
    console.log('Initialisation des badges par défaut...');
    await badgeService.initializeDefaultBadges();
    console.log('✅ Badges initialisés avec succès!');
  } catch (error) {
    console.error("❌ Erreur lors de l'initialisation des badges:", error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
