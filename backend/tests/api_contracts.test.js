import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { resetStore } from '../src/repositories/store.js';

describe('PartPulse API contracts & anonymity', () => {
  beforeEach(() => {
    resetStore();
  });

  it('serves /health with 200', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers, logs in, rotates refresh cookie, and detects replay', async () => {
    const regRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Test Engineer',
      email: 'test@midc.in',
      password: 'Password123',
      role: 'factory',
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.data.accessToken);
    const cookie1 = regRes.headers['set-cookie'];
    assert.ok(cookie1);

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${regRes.body.data.accessToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, 'test@midc.in');

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie1);
    assert.equal(refreshRes.status, 200);

    // Replaying the consumed cookie1 must fail with 401
    const replayRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie1);
    assert.equal(replayRes.status, 401);
  });

  it('enforces anonymity until accepted and requires engineer approval for risky substitutes', async () => {
    const createRes = await request(app).post('/api/v1/requests').send({
      partQuery: '6204-2RS',
      quantity: 4,
      urgency: 'critical',
      factoryId: 'fac-bhosale',
    });
    assert.equal(createRes.status, 201);
    const reqId = createRes.body.data.request.id;
    assert.equal(createRes.body.data.request.activeRing, 1);

    // Supplier identity must be masked before acceptance
    const firstOffer = createRes.body.data.request.offers[0];
    assert.equal(firstOffer.supplier.revealed, false);
    assert.equal(firstOffer.supplier.phone, null);

    // Supplier inbox must also mask requester factory identity
    const portalRes = await request(app).get('/api/v1/suppliers/sup-kulkarni/portal');
    assert.equal(portalRes.status, 200);
    assert.equal(portalRes.body.data.inbox[0].requester.revealed, false);
    assert.equal(portalRes.body.data.inbox[0].requester.phone, null);

    // Widen to Ring 2
    const widenRes = await request(app)
      .post(`/api/v1/requests/${reqId}/widen`)
      .send({ targetRing: 2 });
    assert.equal(widenRes.status, 200);
    assert.equal(widenRes.body.data.request.activeRing, 2);

    // Attempting to accept risky substitute without engineerApprovedRisky -> 422
    const riskyReject = await request(app)
      .post(`/api/v1/requests/${reqId}/accept`)
      .send({
        supplierId: 'sup-apex',
        listingId: 'lst-103',
        engineerApprovedRisky: false,
      });
    assert.equal(riskyReject.status, 422);

    // Accepting Kulkarni safe equivalent unlocks identities on both sides
    const acceptRes = await request(app)
      .post(`/api/v1/requests/${reqId}/accept`)
      .send({
        supplierId: 'sup-kulkarni',
        listingId: 'lst-101',
      });
    assert.equal(acceptRes.status, 200);
    const unlockedOffer = acceptRes.body.data.request.offers.find(
      (o) => o.supplierId === 'sup-kulkarni',
    );
    assert.equal(unlockedOffer.supplier.revealed, true);
    assert.ok(unlockedOffer.supplier.phone);

    // Confirm delivery
    const confirmRes = await request(app)
      .post(`/api/v1/requests/${reqId}/confirm-delivery`)
      .send({ wasAccurate: true });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.request.status, 'confirmed');
  });
});
