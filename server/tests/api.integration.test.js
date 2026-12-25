const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { app } = require('../server');
const User = require('../models/User');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

dotenv.config();

const hasMongo = Boolean(process.env.MONGO_URI);

describe('BudgetBuddy API Integration', { skip: !hasMongo && 'MONGO_URI not configured' }, () => {
  let server;
  let baseUrl;
  const createdUserIds = [];

  const api = async (path, options = {}, origin = 'http://localhost:5173') => {
    const res = await fetch(`${baseUrl}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(origin ? { Origin: origin } : {}),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data, cors: res.headers.get('access-control-allow-origin') };
  };

  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (createdUserIds.length > 0) {
      await Promise.all([
        Transaction.deleteMany({ userId: { $in: createdUserIds } }),
        Budget.deleteMany({ userId: { $in: createdUserIds } }),
        Category.deleteMany({ userId: { $in: createdUserIds } }),
        User.deleteMany({ _id: { $in: createdUserIds } }),
      ]);
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  });

  it('covers health, CORS, auth, categories, transactions, budgets, reports, and user isolation', async () => {
    const ts = Date.now();
    const emailA = `INT_A_${ts}@EXAMPLE.COM`;
    const emailB = `int_b_${ts}@example.com`;

    // 1. Health & CORS rejection
    const health = await api('/health');
    assert.equal(health.status, 200);
    assert.equal(health.cors, 'http://localhost:5173');

    const blocked = await api('/health', {}, 'https://untrusted.example.com');
    assert.equal(blocked.status, 403);

    // 2. Auth validation, register, duplicate, login, protected check
    const badReg = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'bad', password: '123' }),
    });
    assert.equal(badReg.status, 400);

    const regA = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Integration A', email: emailA, password: 'password123' }),
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.data.token);
    assert.equal(regA.data.user.email, emailA.toLowerCase());
    assert.equal('passwordHash' in regA.data.user, false);
    createdUserIds.push(regA.data.user.id);

    const dupReg = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Dup', email: emailA.toLowerCase(), password: 'password123' }),
    });
    assert.equal(dupReg.status, 409);

    const badLogin = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: emailA, password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);

    const loginA = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: emailA, password: 'password123' }),
    });
    assert.equal(loginA.status, 200);
    const authA = { Authorization: `Bearer ${loginA.data.token}` };

    const noAuth = await api('/auth/me');
    assert.equal(noAuth.status, 401);

    const meA = await api('/auth/me', { headers: authA });
    assert.equal(meA.status, 200);
    assert.equal(meA.data.user.email, emailA.toLowerCase());

    // 3. Categories
    const catsRes = await api('/categories', { headers: authA });
    assert.equal(catsRes.status, 200);
    assert.equal(catsRes.data.categories.length, 11);
    const food = catsRes.data.categories.find((c) => c.name === 'Food & Dining');
    const salary = catsRes.data.categories.find((c) => c.type === 'income');

    const delDefault = await api(`/categories/${food._id}`, { method: 'DELETE', headers: authA });
    assert.equal(delDefault.status, 400);

    const customCat = await api('/categories', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({ name: 'Subscriptions', type: 'expense', color: '#8b5cf6' }),
    });
    assert.equal(customCat.status, 201);
    const subCatId = customCat.data.category._id;

    // 4. Transactions CRUD + filters + validation
    const futureExp = await api('/transactions', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        type: 'expense',
        categoryId: subCatId,
        amount: 20,
        date: '2099-01-01',
      }),
    });
    assert.equal(futureExp.status, 400);

    const txIn = await api('/transactions', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        type: 'income',
        categoryId: salary._id,
        amount: 4000,
        description: 'Monthly payroll',
        date: '2026-12-01',
      }),
    });
    assert.equal(txIn.status, 201);

    const txEx = await api('/transactions', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        type: 'expense',
        categoryId: subCatId,
        amount: 85.499,
        description: 'Cloud + SaaS',
        date: '2026-12-10',
      }),
    });
    assert.equal(txEx.status, 201);
    assert.equal(txEx.data.transaction.amount, 85.5);

    const searchRes = await api('/transactions?month=12&year=2026&search=SaaS', { headers: authA });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.transactions.length, 1);

    const updTx = await api(`/transactions/${txEx.data.transaction._id}`, {
      method: 'PUT',
      headers: authA,
      body: JSON.stringify({ amount: 90 }),
    });
    assert.equal(updTx.status, 200);
    assert.equal(updTx.data.transaction.amount, 90);

    // 5. Budgets CRUD & max-limit validation
    const overMaxBudget = await api('/budgets', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({ categoryId: subCatId, monthlyLimit: 99999999999, month: 12, year: 2026 }),
    });
    assert.equal(overMaxBudget.status, 400);

    const bCreate = await api('/budgets', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({ categoryId: subCatId, monthlyLimit: 100, month: 12, year: 2026 }),
    });
    assert.equal(bCreate.status, 201);
    assert.equal(bCreate.data.budget.spent, 90);
    assert.equal(bCreate.data.budget.remaining, 10);

    // 6. Summary & Reports
    const summary = await api('/transactions/summary?month=12&year=2026', { headers: authA });
    assert.equal(summary.status, 200);
    assert.equal(summary.data.totalIncome, 4000);
    assert.equal(summary.data.totalExpenses, 90);
    assert.equal(summary.data.netBalance, 3910);

    const report = await api('/reports/summary?month=12&year=2026', { headers: authA });
    assert.equal(report.status, 200);
    assert.equal(report.data.categoryBreakdown.length, 1);
    assert.equal(report.data.categoryBreakdown[0].percentage, 100);
    assert.equal(report.data.monthlyTrend.length, 6);

    // 7. Cross-user isolation
    const regB = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Integration B', email: emailB, password: 'password123' }),
    });
    createdUserIds.push(regB.data.user.id);
    const authB = { Authorization: `Bearer ${regB.data.token}` };

    const crossTx = await api(`/transactions/${txEx.data.transaction._id}`, { headers: authB });
    const crossBudget = await api(`/budgets/${bCreate.data.budget._id}`, {
      method: 'DELETE',
      headers: authB,
    });
    assert.equal(crossTx.status, 404);
    assert.equal(crossBudget.status, 404);

    // 8. Delete cleanup via API
    assert.equal(
      (await api(`/transactions/${txEx.data.transaction._id}`, { method: 'DELETE', headers: authA }))
        .status,
      200
    );
    assert.equal(
      (await api(`/transactions/${txIn.data.transaction._id}`, { method: 'DELETE', headers: authA }))
        .status,
      200
    );
    assert.equal(
      (await api(`/budgets/${bCreate.data.budget._id}`, { method: 'DELETE', headers: authA })).status,
      200
    );
    assert.equal((await api(`/categories/${subCatId}`, { method: 'DELETE', headers: authA })).status, 200);
  });
});
