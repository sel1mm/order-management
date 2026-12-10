import { getHealth } from '../services/healthService.js';

export function healthController(req, res) {
  res.json({ success: true, data: getHealth() });
}
