import { getUserById, verifyAccessTokenSession } from '../services/authService.js';
import { appError } from '../utils/appError.js';

async function authenticate(req) {
  const header = req.get('authorization');
  const match = typeof header === 'string' && /^Bearer ([A-Za-z0-9_.-]+)$/i.exec(header);
  if (!match) throw appError(401, 'UNAUTHENTICATED');
  const session = verifyAccessTokenSession(match[1]);
  const user = await getUserById(session.id, session.version);
  req.actor = { id: user.id, role: user.role };
}

export async function requireAuth(req, res, next) {
  await authenticate(req);
  next();
}

export async function optionalAuth(req, res, next) {
  // A supplied invalid/expired header is never silently treated as a guest.
  if (req.headers.authorization !== undefined) await authenticate(req);
  next();
}

export function requireRole(role) {
  if (!['USER', 'ADMIN'].includes(role)) throw new TypeError('Unsupported role');
  return (req, res, next) => {
    if (!req.actor) throw appError(401, 'UNAUTHENTICATED');
    if (req.actor.role !== role) throw appError(403, 'FORBIDDEN');
    next();
  };
}
