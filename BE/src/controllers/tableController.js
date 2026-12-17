import * as service from '../services/tableService.js';

const send = (res, data, status = 200) => res.status(status).json({ success: true, data });
export async function publicTable(req, res) { res.set('Cache-Control', 'no-store'); send(res, await service.getPublicTable(req.params.token)); }
export async function list(req, res) { send(res, await service.listTables(req.actor)); }
export async function create(req, res) { send(res, await service.createTable(req.actor, req.body), 201); }
export async function detail(req, res) { send(res, await service.getTable(req.actor, req.params.id)); }
export async function update(req, res) { send(res, await service.updateTable(req.actor, req.params.id, req.body)); }
export async function status(req, res) { send(res, await service.changeTableStatus(req.actor, req.params.id, req.body)); }
export async function qr(req, res) { res.set('Cache-Control', 'no-store'); send(res, await service.regenerateTableQr(req.actor, req.params.id, process.env.PUBLIC_APP_URL || process.env.CLIENT_ORIGIN)); }
export async function close(req, res) { send(res, await service.closeTableSession(req.actor, req.params.id)); }
