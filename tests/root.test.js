process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/index');

describe('GET /health', () => {
  test('reports ok with a timestamp', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.timestamp).toBe('string');
  });
});

describe('GET /', () => {
  test('returns API info', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: 'Taskr API', version: '1.0.0', docs: '/health' });
  });
});

describe('POST /webhooks/task-update', () => {
  test('acknowledges the payload', async () => {
    const res = await request(app).post('/webhooks/task-update').send({ task_id: 1 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: true });
  });
});
