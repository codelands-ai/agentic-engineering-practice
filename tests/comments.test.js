process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/index');
const { db } = require('../src/db/connection');
const { createSchema } = require('./schema');

beforeAll(() => {
  createSchema(db);
});

beforeEach(() => {
  db.exec('DELETE FROM task_tags; DELETE FROM comments; DELETE FROM tasks; DELETE FROM projects; DELETE FROM users; DELETE FROM tags;');
  db.prepare('INSERT INTO users (id, name, email) VALUES (1, ?, ?)').run('Test User', 'test@example.com');
  db.prepare("INSERT INTO tasks (id, title) VALUES (1, 'Task A')").run();
});

describe('GET /tasks/:id/comments', () => {
  test('returns comments with the author name', async () => {
    db.prepare("INSERT INTO comments (task_id, user_id, body) VALUES (1, 1, 'Hello')").run();
    const res = await request(app).get('/tasks/1/comments');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ body: 'Hello', user_name: 'Test User' });
  });

  test('returns 404 for an unknown task', async () => {
    const res = await request(app).get('/tasks/999/comments');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
  });
});

describe('POST /tasks/:id/comments', () => {
  test('creates a comment', async () => {
    const res = await request(app).post('/tasks/1/comments').send({ user_id: 1, body: 'Nice work' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ task_id: 1, user_id: 1, body: 'Nice work', user_name: 'Test User' });
  });

  test('returns 404 for an unknown task', async () => {
    const res = await request(app).post('/tasks/999/comments').send({ user_id: 1, body: 'x' });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
  });

  test('returns 400 when body is missing', async () => {
    const res = await request(app).post('/tasks/1/comments').send({ user_id: 1 });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'body is required' });
  });

  test('returns 400 when user_id is missing', async () => {
    const res = await request(app).post('/tasks/1/comments').send({ body: 'x' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'user_id is required' });
  });

  test('returns 400 when the user does not exist', async () => {
    const res = await request(app).post('/tasks/1/comments').send({ user_id: 999, body: 'x' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'user not found' });
  });
});
