import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import Table from '../src/models/tableModel.js';
import TableSession from '../src/models/tableSessionModel.js';
import { createTable, updateTable, changeTableStatus, regenerateTableQr, getPublicTable, listTables, withTableLock, closeTableSession } from '../src/services/tableService.js';
import { connectTestDatabase, assertConnectedTestDatabase, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('Table foundation: guarded Mongo CRUD, QR rotation, roles, exclusive writer and ACTIVE uniqueness', async () => {
  await connectTestDatabase();
  const db = assertConnectedTestDatabase();
  const ids = { tables: [], sessions: [] };
  const admin = { id: String(new mongoose.Types.ObjectId()), role: 'ADMIN' };
  try {
    await Promise.all([Table.init(), TableSession.init()]);
    await assert.rejects(createTable(null, {}), { status: 401 });
    await assert.rejects(createTable({ role: 'USER' }, {}), { status: 403 });
    const input = { code: `T-${randomUUID().slice(0, 20)}`, name: 'Test table', area: 'Test' };
    const table = await createTable(admin, input); ids.tables.push(table._id);
    await assert.rejects(createTable(admin, input), { status: 409, code: 'TABLE_CODE_EXISTS' });
    await assert.rejects(updateTable(admin, table.id, { ...input, qrTokenHash: 'forged' }), { status: 400 });
    assert.equal((await updateTable(admin, table.id, { ...input, name: 'Updated' })).name, 'Updated');
    const first = await regenerateTableQr(admin, table.id, 'http://localhost:5173');
    const token = first.url.split('/').at(-1);
    assert.match(token, /^[a-f\d]{64}$/);
    assert.deepEqual(await getPublicTable(token), { code: input.code.toUpperCase(), name: 'Updated', visitKey: table.visitKey, canOrder: true });
    assert.equal(await TableSession.countDocuments({ tableId: table._id }), 0, 'scan does not open session');
    const serialized = JSON.stringify(await listTables(admin));
    assert.ok(!serialized.includes(token));
    assert.ok(!serialized.includes('qrTokenHash'));
    await regenerateTableQr(admin, table.id, 'http://localhost:5173');
    await assert.rejects(getPublicTable(token), { status: 404 });
    await assert.rejects(getPublicTable('invalid'), { status: 404 });
    await changeTableStatus(admin, table.id, { status: 'INACTIVE' });
    const current = await regenerateTableQr(admin, table.id, 'http://localhost:5173');
    assert.equal((await getPublicTable(current.url.split('/').at(-1))).canOrder, false);
    await changeTableStatus(admin, table.id, { status: 'AVAILABLE' });
    let release;
    let entered;
    const ready = new Promise((resolve) => { entered = resolve; });
    const hold = new Promise((resolve) => { release = resolve; });
    const writer = withTableLock(table.id, async () => { entered(); await hold; });
    await ready;
    await assert.rejects(withTableLock(table.id, async () => {}), { status: 409, code: 'TABLE_BUSY' });
    release(); await writer;
    const session = await TableSession.create({ tableId: table._id }); ids.sessions.push(session._id);
    await assert.rejects(TableSession.create({ tableId: table._id }), { code: 11000 });
    await assert.rejects(changeTableStatus(admin, table.id, { status: 'INACTIVE' }), { status: 409 });
    await Table.updateOne({ _id: table._id }, { $set: { status: 'OCCUPIED', currentSessionId: session._id } });
    await closeTableSession(admin, table.id);
    assert.equal((await TableSession.findById(session._id)).status, 'CLOSED');
    assert.equal((await Table.findById(table._id)).status, 'NEEDS_CLEANING');
    await assert.rejects(closeTableSession(admin, table.id), { status: 409 });
    await changeTableStatus(admin, table.id, { status: 'AVAILABLE' });
    await assert.rejects(withTableLock(table.id, async () => { throw new Error('uncertain driver outcome'); }));
    await assert.rejects(withTableLock(table.id, async () => {}), { status: 409, code: 'TABLE_BUSY' });
  } finally {
    // Explicit invocation-owned IDs only; never clean a collection or runtime DB.
    assert.equal(mongoose.connection.name, db);
    await TableSession.deleteMany({ _id: { $in: ids.sessions } });
    await Table.deleteMany({ _id: { $in: ids.tables } });
    await disconnectTestDatabase();
  }
});
