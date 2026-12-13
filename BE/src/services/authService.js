import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { loadAuthConfig } from '../config/env.js';
import { validateRegisterInput, validateLoginInput } from '../validators/authValidator.js';
import { appError } from '../utils/appError.js';

function requireDatabase() {
  if (mongoose.connection.readyState !== 1) throw appError(503, 'DATABASE_UNAVAILABLE');
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}

function databaseError(error) {
  if (error?.code === 11000) return appError(409, 'EMAIL_EXISTS');
  if (['MongoNetworkError', 'MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNotConnectedError', 'MongoTopologyClosedError'].includes(error?.name)
    || mongoose.connection.readyState !== 1) return appError(503, 'DATABASE_UNAVAILABLE');
  return error;
}

async function createUser(input, role) {
  const values = validateRegisterInput(input);
  loadAuthConfig();
  requireDatabase();
  const passwordHash = await bcrypt.hash(values.password, 12);
  try {
    await User.init();
    // No client role/userId is copied into the document.
    const user = await User.create({ name: values.name, email: values.email, passwordHash, role });
    return publicUser(user);
  } catch (error) {
    throw databaseError(error);
  }
}

export async function register(input) {
  return createUser(input, 'USER');
}

export async function createAdmin(input) {
  return createUser(input, 'ADMIN');
}

export async function login(input) {
  const values = validateLoginInput(input);
  const config = loadAuthConfig();
  requireDatabase();
  let user;
  try {
    user = await User.findOne({ email: values.email }).select('+passwordHash');
  } catch (error) {
    throw databaseError(error);
  }
  if (!user || !await bcrypt.compare(values.password, user.passwordHash)) throw appError(401, 'INVALID_CREDENTIALS');
  const token = jwt.sign({}, config.jwtSecret, {
    algorithm: 'HS256', subject: String(user._id), expiresIn: config.expiresIn,
    issuer: config.jwtIssuer, audience: config.jwtAudience,
  });
  return { user: publicUser(user), token, expiresIn: config.expiresIn };
}

export function verifyAccessToken(token) {
  const config = loadAuthConfig();
  try {
    const claims = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256'], issuer: config.jwtIssuer, audience: config.jwtAudience,
    });
    if (typeof claims.sub !== 'string' || !/^[a-f\d]{24}$/i.test(claims.sub)
      || !Number.isSafeInteger(claims.exp) || !Number.isSafeInteger(claims.iat)
      || claims.exp - claims.iat !== 7200) throw new Error('Invalid claims');
    return claims.sub;
  } catch {
    throw appError(401, 'UNAUTHENTICATED');
  }
}

export async function getUserById(id) {
  requireDatabase();
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) throw appError(401, 'UNAUTHENTICATED');
  try {
    const user = await User.findById(id).select('name email role').lean();
    if (!user) throw appError(401, 'UNAUTHENTICATED');
    return publicUser(user);
  } catch (error) {
    throw databaseError(error);
  }
}
