/**
 * Authentication Tests
 * Jira: TM-6
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server').app;
const User = require('../models/User');

describe('Authentication', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/timetable-test');
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new admin user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Admin',
          email: 'admin@test.com',
          password: 'password123',
          role: 'admin',
        });

      expect(response.status).toBe(201);
      expect(response.body.user).toHaveProperty('email', 'admin@test.com');
    });

    it('should not register with duplicate email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Admin 2',
          email: 'admin@test.com',
          password: 'password123',
          role: 'admin',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@test.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
    });

    it('should not login with invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@test.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
    });
  });
});
