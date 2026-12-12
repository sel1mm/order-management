import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config/env.js";
import { errorHandler } from "../src/middlewares/errorHandler.js";
import { appError, AppError } from "../src/utils/appError.js";
async function withServer(run) {
  const server = createApp(loadConfig({})).listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("health là liveness, không cần MongoDB", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      success: true,
      data: { status: "ok", database: "not_configured" },
    });
  });
});

test("404 trả JSON thống nhất", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/missing`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      success: false,
      message: "Không tìm thấy tài nguyên.",
    });
  });
});

test("JSON lỗi trả 400, không phản chiếu dữ liệu đầu vào", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/health`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{secret-token",
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      success: false,
      message: "Yêu cầu không hợp lệ.",
    });
  });
});

test("CORS chỉ cho phép origin đã cấu hình và hỗ trợ preflight", async () => {
  await withServer(async (base) => {
    const allowed = await fetch(`${base}/api/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
    const denied = await fetch(`${base}/api/health`, {
      headers: { Origin: "https://untrusted.example" },
    });
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
    const preflight = await fetch(`${base}/api/health`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:5173",
        "Access-Control-Request-Method": "GET",
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(
      preflight.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
  });
});

test("5xx không rò rỉ thông tin lỗi nội bộ", () => {
  let status;
  let body;
  const res = {
    status(value) {
      status = value;
      return this;
    },
    json(value) {
      body = value;
    },
  };
  errorHandler(new Error("mongodb://user:secret@example/db"), {}, res, () =>
    assert.fail("unexpected next"),
  );
  assert.equal(status, 500);
  assert.deepEqual(body, { success: false, message: "Lỗi máy chủ nội bộ." });
});

test('AppError returns only allowlisted business messages', () => {
  let status;
  let body;
  const res = {
    status(value) {
      status = value;
      return this;
    },
    json(value) {
      body = value;
    },
  };

  errorHandler(appError(404, 'NOT_FOUND'), {}, res, () =>
    assert.fail('unexpected next'),
  );

  assert.equal(status, 404);
  assert.deepEqual(body, {
    success: false,
    message: 'Không tìm thấy tài nguyên.',
  });
});

test('AppError rejects unknown codes and mismatched statuses', () => {
  assert.throws(() => new AppError(500, 'INTERNAL'), TypeError);
  assert.throws(() => new AppError(404, 'CUSTOM_MESSAGE'), TypeError);
  assert.throws(() => new AppError(400, 'NOT_FOUND'), TypeError);
});

test('HTTP parser errors use a safe allowlisted message', () => {
  let status;
  let body;
  const res = {
    status(value) {
      status = value;
      return this;
    },
    json(value) {
      body = value;
    },
  };

  errorHandler({ status: 413, message: 'private body details' }, {}, res, () =>
    assert.fail('unexpected next'),
  );

  assert.equal(status, 413);
  assert.deepEqual(body, {
    success: false,
    message: 'Nội dung yêu cầu quá lớn.',
  });
});

test('native async route errors reach the sanitized HTTP handler', async () => {
  const app = express();
  app.get('/failure', async () => {
    throw new Error('mongodb://user:secret@example/db');
  });
  app.use(errorHandler);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/failure`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), {
      success: false,
      message: 'Lỗi máy chủ nội bộ.',
    });
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
