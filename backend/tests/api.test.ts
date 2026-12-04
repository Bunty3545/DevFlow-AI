import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app, { initializeBackend } from '../src/server';
import { calculateProjectRisk } from '../src/services/riskEngine';
import { runMonteCarloSimulation } from '../src/services/monteCarloEngine';
import { sanitizeValue, escapeRegex } from '../src/utils/validation';

let server: http.Server;
let baseUrl = '';

async function request(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {}
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let parsed: any = text;
  try {
    parsed = JSON.parse(text);
  } catch {}

  return {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()) as any,
    body: parsed,
  };
}

describe('DevFlow AI Backend Security, Validation & Domain Engine', () => {
  let adminToken = '';
  let officerToken = '';
  let agencyToken = '';

  before(async () => {
    process.env.NODE_ENV = 'test';
    await initializeBackend();

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as { port: number };
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    const [adminLogin, officerLogin, agencyLogin] = await Promise.all([
      request('/api/auth/login', {
        method: 'POST',
        body: { email: 'admin@infrawatch.gov.in', password: 'Admin@123' },
      }),
      request('/api/auth/login', {
        method: 'POST',
        body: { email: 'officer@infrawatch.gov.in', password: 'Officer@123' },
      }),
      request('/api/auth/login', {
        method: 'POST',
        body: { email: 'agency@infrawatch.gov.in', password: 'Agency@123' },
      }),
    ]);

    adminToken = adminLogin.body.token;
    officerToken = officerLogin.body.token;
    agencyToken = agencyLogin.body.token;
  });

  after(async () => {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('exposes health endpoint with defensive security headers and X-Request-Id', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.ok(res.headers['x-request-id']);
  });

  it('rejects unauthenticated requests to protected routes with 401', async () => {
    const res = await request('/api/projects');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('blocks self-registration privilege escalation to admin', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Rogue Tester',
        email: `rogue_${Date.now()}@example.com`,
        password: 'Password@123',
        role: 'admin',
      },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
  });

  it('rejects invalid credentials cleanly without any hardcoded bypass', async () => {
    const res = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'poolasai23@lpu.in', password: 'WrongPassword123' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('enforces strict RBAC across settings, users, telemetry, and project deletion', async () => {
    // Non-admin cannot view user directory
    const usersAsOfficer = await request('/api/users', { token: officerToken });
    assert.equal(usersAsOfficer.status, 403);

    // Non-admin cannot update settings
    const settingsAsAgency = await request('/api/settings', {
      method: 'PUT',
      token: agencyToken,
      body: { cpiCutoff: 0.7 },
    });
    assert.equal(settingsAsAgency.status, 403);

    // Non-admin cannot access operational telemetry
    const telAsOfficer = await request('/api/telemetry', { token: officerToken });
    assert.equal(telAsOfficer.status, 403);

    // Officer cannot delete projects (Admin only)
    const delAsOfficer = await request('/api/projects/PRJ-NHAI-001', {
      method: 'DELETE',
      token: officerToken,
    });
    assert.equal(delAsOfficer.status, 403);

    // Admin CAN access telemetry and settings
    const telAsAdmin = await request('/api/telemetry', { token: adminToken });
    assert.equal(telAsAdmin.status, 200);
    assert.equal(telAsAdmin.body.success, true);
  });

  it('validates and sanitizes malformed inputs, NoSQL operators, and regex metacharacters', async () => {
    const sanitized = sanitizeValue({
      name: '  Clean Name  ',
      $where: 'malicious()',
      nested: { $gt: 0, safe: 'ok' },
    }) as any;
    assert.equal(sanitized.name, 'Clean Name');
    assert.equal(sanitized.$where, undefined);
    assert.equal(sanitized.nested.$gt, undefined);
    assert.equal(sanitized.nested.safe, 'ok');
    assert.equal(escapeRegex('PRJ.*(001)+?'), 'PRJ\\.\\*\\(001\\)\\+\\?');

    // Invalid project payload returns 400 with field errors
    const badProject = await request('/api/projects', {
      method: 'POST',
      token: adminToken,
      body: {
        projectId: 'X',
        name: 'A',
        approvedCost: -50,
        actualProgress: 180,
      },
    });
    assert.equal(badProject.status, 400);
    assert.equal(badProject.body.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(badProject.body.errors) && badProject.body.errors.length >= 3);
  });

  it('enforces monitoring submission -> officer approval workflow idempotently', async () => {
    const submitRes = await request('/api/monitoring/PRJ-NHAI-001/updates', {
      method: 'POST',
      token: agencyToken,
      body: {
        physicalProgress: 82,
        periodExpenditure: 15,
        workCompletedSummary: 'Completed 2.4 km bituminous wearing course and median barrier.',
      },
    });
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.data.status, 'Pending Review');
    const updateId = submitRes.body.data._id;

    // Agency cannot approve its own submission
    const selfApprove = await request(`/api/monitoring/updates/${updateId}/review`, {
      method: 'PUT',
      token: agencyToken,
      body: { status: 'Approved', reviewRemarks: 'Self test' },
    });
    assert.equal(selfApprove.status, 403);

    // Officer approves once -> 200
    const approveRes = await request(`/api/monitoring/updates/${updateId}/review`, {
      method: 'PUT',
      token: officerToken,
      body: { status: 'Approved', reviewRemarks: 'Verified site progress.' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.status, 'Approved');

    // Second approval attempt is rejected with 409 Conflict (prevents double-counting expenditure)
    const doubleApprove = await request(`/api/monitoring/updates/${updateId}/review`, {
      method: 'PUT',
      token: officerToken,
      body: { status: 'Approved' },
    });
    assert.equal(doubleApprove.status, 409);
  });

  it('returns structured 404 JSON for unknown API routes', async () => {
    const res = await request('/api/nonexistent-endpoint', { token: adminToken });
    assert.equal(res.status, 404);
    assert.equal(res.body.code, 'NOT_FOUND');
  });

  it('computes deterministic EVM risk metrics and monotonic Monte Carlo percentiles', () => {
    const mockProject: any = {
      projectId: 'PRJ-TEST-01',
      name: 'Test Corridor',
      approvedCost: 1000,
      revisedCost: 1250,
      actualExpenditure: 900,
      plannedProgress: 80,
      actualProgress: 50,
      startDate: new Date('2023-01-01'),
      targetCompletionDate: new Date('2026-01-01'),
    };

    const risk = calculateProjectRisk(mockProject, [], []);
    assert.ok(risk.riskScore >= 50 && risk.riskScore <= 100);
    assert.ok(risk.cpi < 1);
    assert.ok(risk.spi < 1);

    const mc = runMonteCarloSimulation(mockProject, [], [], 500);
    assert.ok(mc.p10DelayMonths <= mc.p50DelayMonths);
    assert.ok(mc.p50DelayMonths <= mc.p90DelayMonths);
    assert.ok(mc.p10Cost <= mc.p50Cost);
    assert.ok(mc.p50Cost <= mc.p90Cost);
  });
});
