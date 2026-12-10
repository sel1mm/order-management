import mongoose from 'mongoose';

const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
let configured = false;

export async function connectDatabase(uri) {
  configured = Boolean(uri);
  if (!configured) {
    console.warn('MONGODB_URI chưa được cấu hình; bỏ qua kết nối MongoDB.');
    return;
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export function getDatabaseStatus() {
  return configured
    ? (states[mongoose.connection.readyState] ?? 'unknown')
    : 'not_configured';
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
