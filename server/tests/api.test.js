import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongod;
let app;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-for-attendance-suite';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('REST API integration & data isolation', () => {
  let tokenA;
  let tokenB;
  let subjectIdA;
  let recordIdA;

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/subjects');
    assert.equal(res.status, 401);
  });

  it('registers two users and hashes passwords (never returns password)', async () => {
    const resA = await request(app).post('/api/auth/register').send({
      name: 'Alice Student',
      email: 'alice@college.edu',
      password: 'Password123!',
    });
    assert.equal(resA.status, 201);
    assert.ok(resA.body.token);
    assert.equal(resA.body.user.password, undefined);
    tokenA = resA.body.token;

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice Dup',
      email: 'alice@college.edu',
      password: 'Password123!',
    });
    assert.equal(dup.status, 409);

    const resB = await request(app).post('/api/auth/register').send({
      name: 'Bob Student',
      email: 'bob@college.edu',
      password: 'Password123!',
    });
    assert.equal(resB.status, 201);
    tokenB = resB.body.token;
  });

  it('authenticates login and /api/auth/me', async () => {
    const bad = await request(app).post('/api/auth/login').send({
      email: 'alice@college.edu',
      password: 'WrongPassword',
    });
    assert.equal(bad.status, 401);

    const ok = await request(app).post('/api/auth/login').send({
      email: 'alice@college.edu',
      password: 'Password123!',
    });
    assert.equal(ok.status, 200);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'alice@college.edu');
  });

  it('creates subject, logs attendance, excludes cancelled, and supports undo', async () => {
    const createRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        subjectName: 'Operating Systems',
        subjectCode: 'cs301',
        requiredPercentage: 75,
        initialAttended: 3,
        initialMissed: 1,
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.subject.subjectCode, 'CS301');
    assert.equal(createRes.body.subject.percentage, 75);
    assert.equal(createRes.body.subject.safeBunks, 0);
    subjectIdA = createRes.body.subject._id;

    // Add cancelled class -> conducted & percentage must stay unchanged
    const cancelRes = await request(app)
      .post(`/api/subjects/${subjectIdA}/attendance`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'cancelled', note: 'Holiday' });
    assert.equal(cancelRes.status, 201);
    assert.equal(cancelRes.body.subject.conducted, 4);
    assert.equal(cancelRes.body.subject.cancelled, 1);
    assert.equal(cancelRes.body.subject.percentage, 75);
    recordIdA = cancelRes.body.record._id;

    // Add attended -> 4/5 = 80%, safeBunks = floor(4/0.75 - 5) = 0
    const attendRes = await request(app)
      .post(`/api/subjects/${subjectIdA}/attendance`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'attended' });
    assert.equal(attendRes.status, 201);
    assert.equal(attendRes.body.subject.percentage, 80);

    // Undo cancelled record
    const delRes = await request(app)
      .delete(`/api/subjects/${subjectIdA}/attendance/${recordIdA}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.subject.cancelled, 0);
    assert.equal(delRes.body.subject.percentage, 80);
  });

  it('strictly isolates user data across accounts', async () => {
    const listB = await request(app)
      .get('/api/subjects')
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.subjects.length, 0);

    const getA = await request(app)
      .get(`/api/subjects/${subjectIdA}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(getA.status, 404);

    const logA = await request(app)
      .post(`/api/subjects/${subjectIdA}/attendance`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'missed' });
    assert.equal(logA.status, 404);

    const delA = await request(app)
      .delete(`/api/subjects/${subjectIdA}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(delA.status, 404);
  });

  it('serves overview and subject analytics accurately', async () => {
    const overview = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(overview.status, 200);
    assert.equal(overview.body.overview.totalConducted, 5);
    assert.equal(overview.body.overview.totalAttended, 4);
    assert.equal(overview.body.overview.overallPercentage, 80);

    const subjectsAnalytics = await request(app)
      .get('/api/analytics/subjects')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(subjectsAnalytics.status, 200);
    assert.equal(subjectsAnalytics.body.comparison.length, 1);
  });
});
