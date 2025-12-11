import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import helmet from 'helmet';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security
  app.use(helmet());
  app.enableCors();

  // Global Exception Filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Maranatha API')
    .setDescription(
      "API pour l'application de suivi d'habitudes Maranatha. Inclut la gestion des profils utilisateurs, habitudes, badges et Bible.",
    )
    .setVersion('1.0')
    .addTag('bible', 'Gestion de la Bible')
    .addTag('user-profiles', 'Gestion des profils utilisateurs')
    .addTag('habits', 'Gestion des habitudes')
    .addTag('badges', 'Gestion des badges')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'Bible API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 7000;

  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
  console.log(`Swagger Docs available at: ${await app.getUrl()}/api`);
}
bootstrap();
