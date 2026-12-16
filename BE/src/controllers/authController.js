import * as authService from '../services/authService.js';

export async function register(req, res) {
  const user = await authService.register(req.body);
  res.status(201).json({ success: true, data: user });
}

export async function login(req, res) {
  const result = await authService.login(req.body);
  res.json({ success: true, data: result });
}

export async function getMe(req, res) {
  const user = await authService.getUserById(req.actor.id);
  res.json({ success: true, data: user });
}

export async function updateMe(req, res) {
  const user = await authService.updateProfile(req.actor.id, req.body);
  res.json({ success: true, data: user });
}

export async function changePassword(req, res) {
  await authService.changePassword(req.actor.id, req.body);
  res.json({ success: true, data: null });
}
