// Test-only HTTP harness. Never imported/mounted by the production application.
import express from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';
import User from '../src/models/userModel.js';
import authRoutes from '../src/routes/authRoutes.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { appError } from '../src/utils/appError.js';
import { requireAuth } from '../src/middlewares/authMiddleware.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

Object.assign(process.env, { JWT_SECRET: randomBytes(48).toString('base64'), JWT_ISSUER: 'client-test', JWT_AUDIENCE: 'client-test-web' });
await connectTestDatabase();
assertConnectedTestDatabase();
await User.init();
const ownedIds = [];
let mode = 'normal';
let delayed;
const app = express();
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body) => {
    if (req.originalUrl === '/api/auth/register' && res.statusCode === 201) ownedIds.push(body.data.id);
    return json(body);
  };
  next();
});
app.get('/api/test/mode/:value', (req, res) => { mode = req.params.value; res.json({ success: true }); });
app.get('/api/test/forbidden', (req, res) => { throw appError(403, 'FORBIDDEN'); });
app.post('/api/test/admin', requireAuth, async (req, res) => {
  if (!ownedIds.includes(req.actor.id)) throw appError(403, 'FORBIDDEN');
  await User.updateOne({ _id: req.actor.id }, { $set: { role: 'ADMIN' } });
  res.json({ success: true });
});
app.get('/api/test/late401', (req, res) => { delayed = res; });
app.get('/api/test/late-ready', (req, res) => res.json({ ready: Boolean(delayed) }));
app.get('/api/test/release', (req, res) => {
  delayed?.status(401).json({ success: false, message: 'Vui lòng đăng nhập.' });
  delayed = null;
  res.json({ success: true });
});
app.use('/api/auth/me', (req, res, next) => {
  if (mode === '503') throw appError(503, 'DATABASE_UNAVAILABLE');
  if (mode === '401') throw appError(401, 'UNAUTHENTICATED');
  if (mode === 'network') { req.socket.destroy(); return; }
  if (mode === 'slow') { setTimeout(next, 300); return; }
  next();
});
app.use('/api/auth', authRoutes);
app.post('/api/test/finish', async (req, res) => {
  if (ownedIds.length) await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
  const remaining = await User.countDocuments({ _id: { $in: ownedIds } });
  await disconnectTestDatabase();
  res.json({ success: true, remaining });
  server.close();
});
app.use(errorHandler);
const server = app.listen(0, '127.0.0.1', () => console.log(JSON.stringify({ port: server.address().port })));
