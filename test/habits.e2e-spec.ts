import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import {
  HabitCategory,
  HabitFrequency,
} from '../src/habits/schemas/habit.schema';
import { BadgeType } from '../src/habits/schemas/badge.schema';

describe('Habits (e2e)', () => {
  let app: INestApplication;
  let userId: string;
  let habitId: string;
  let badgeId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('User Profiles', () => {
    it('POST /user-profiles - should create a user profile', () => {
      userId = `user_${Date.now()}`;
      return request(app.getHttpServer())
        .post('/user-profiles')
        .send({
          id: userId,
          email: `test_${Date.now()}@example.com`,
          displayName: 'Test User',
          level: 1,
          experiencePoints: 0,
          totalPoints: 0,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBe(userId);
          expect(res.body.email).toContain('@example.com');
        });
    });

    it('GET /user-profiles/:id - should get a user profile', () => {
      return request(app.getHttpServer())
        .get(`/user-profiles/${userId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(userId);
        });
    });

    it('PATCH /user-profiles/:id - should update a user profile', () => {
      return request(app.getHttpServer())
        .patch(`/user-profiles/${userId}`)
        .send({
          displayName: 'Updated Name',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.displayName).toBe('Updated Name');
        });
    });
  });

  describe('Habits', () => {
    it('POST /habits - should create a habit', () => {
      habitId = `habit_${Date.now()}`;
      return request(app.getHttpServer())
        .post('/habits')
        .send({
          id: habitId,
          userId: userId,
          title: 'Morning Run',
          description: 'Run 5km every morning',
          category: HabitCategory.fitness,
          icon: '🏃',
          color: 0xff0000,
          frequency: HabitFrequency.daily,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBe(habitId);
          expect(res.body.title).toBe('Morning Run');
        });
    });

    it('GET /habits/user/:userId - should get user habits', () => {
      return request(app.getHttpServer())
        .get(`/habits/user/${userId}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('POST /habits/:id/complete - should complete a habit', () => {
      const today = new Date().toISOString().split('T')[0];
      return request(app.getHttpServer())
        .post(`/habits/${habitId}/complete`)
        .send({
          date: today,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.totalCompletions).toBeGreaterThan(0);
        });
    });

    it('GET /habits/:id - should get a habit', () => {
      return request(app.getHttpServer())
        .get(`/habits/${habitId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(habitId);
        });
    });
  });

  describe('Badges', () => {
    it('POST /badges/initialize - should initialize default badges', () => {
      return request(app.getHttpServer())
        .post('/badges/initialize')
        .expect(201)
        .expect((res) => {
          expect(res.body.message).toContain('initialisés');
        });
    });

    it('GET /badges - should get all badges', () => {
      return request(app.getHttpServer())
        .get('/badges')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          badgeId = res.body[0].id;
        });
    });

    it('GET /badges/:id - should get a badge', () => {
      return request(app.getHttpServer())
        .get(`/badges/${badgeId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(badgeId);
        });
    });
  });
});
