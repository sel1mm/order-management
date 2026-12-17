import 'dotenv/config';
import { createApp } from './app.js';
import Order from './models/orderModel.js';
import Table from './models/tableModel.js';
import TableSession from './models/tableSessionModel.js';
import { loadBusinessConfig } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

let server;
let stopping = false;

async function shutdown(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  const timeout = setTimeout(() => {
    console.error('Quá thời gian đóng máy chủ.');
    process.exit(1);
  }, 10000);
  timeout.unref();

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await disconnectDatabase();
    process.exitCode = exitCode;
  } catch {
    console.error('Không thể đóng máy chủ an toàn.');
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
}

process.once('SIGINT', () => { void shutdown(); });
process.once('SIGTERM', () => { void shutdown(); });

try {
  const config = loadBusinessConfig();
  await connectDatabase(config.mongoUri);
  // Wait for non-destructive index creation before accepting keyed checkout requests.
  await Promise.all([Order.init(), Table.init(), TableSession.init()]);
  if (!stopping) {
    const app = createApp(config);
    server = app.listen(config.port, process.env.HOST || '127.0.0.1', () => {
      console.log(`API đang chạy tại http://localhost:${config.port}`);
    });
    server.on('error', () => {
      console.error('Không thể khởi động HTTP server.');
      void shutdown(1);
    });
  } else {
    await disconnectDatabase();
  }
} catch {
  // Không log lỗi gốc vì driver có thể đưa URI/thông tin đăng nhập vào lỗi.
  console.error('Khởi động thất bại. Kiểm tra PORT, CLIENT_ORIGIN, MONGODB_URI và kết nối MongoDB.');
  await shutdown(1);
}
