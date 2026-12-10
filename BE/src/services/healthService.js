import { getDatabaseStatus } from '../config/database.js';

export function getHealth() {
  return {
    status: 'ok',
    database: getDatabaseStatus(),
  };
}
