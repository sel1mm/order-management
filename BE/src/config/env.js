export function loadConfig(env = process.env) {
  const portText = env.PORT ?? '5000';
  if (!/^\d+$/.test(portText) || Number(portText) < 1 || Number(portText) > 65535) {
    throw new Error('PORT phải là số nguyên từ 1 đến 65535.');
  }

  const clientOrigin = env.CLIENT_ORIGIN ?? 'http://localhost:5173';
  let origin;
  try {
    origin = new URL(clientOrigin);
  } catch {
    throw new Error('CLIENT_ORIGIN phải là HTTP(S) origin hợp lệ.');
  }
  if (!['http:', 'https:'].includes(origin.protocol)
    || origin.origin !== clientOrigin
    || origin.username || origin.password) {
    throw new Error('CLIENT_ORIGIN phải là HTTP(S) origin, không có path hoặc thông tin đăng nhập.');
  }

  const mongoUri = (env.MONGODB_URI ?? '').trim();
  if (mongoUri && !/^mongodb(?:\+srv)?:\/\/[^\s]+$/.test(mongoUri)) {
    throw new Error('MONGODB_URI phải sử dụng mongodb:// hoặc mongodb+srv://.');
  }

  return { port: Number(portText), clientOrigin, mongoUri };
}
