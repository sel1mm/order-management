import { appError } from '../utils/appError.js';

export function noQuery(req, res, next) {
  if (Object.keys(req.query).length) throw appError(400, 'INVALID_INPUT');
  next();
}

export function noBody(req, res, next) {
  if (req.body !== undefined) throw appError(400, 'INVALID_INPUT');
  next();
}
