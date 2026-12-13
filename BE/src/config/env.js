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

export function loadAuthConfig(env = process.env) {
  const mongoUri = loadConfig(env).mongoUri;
  if (!mongoUri) throw new Error('MONGODB_URI là bắt buộc cho ứng dụng nghiệp vụ.');
  const jwtSecret = env.JWT_SECRET;
  if (typeof jwtSecret !== 'string' || Buffer.byteLength(jwtSecret, 'utf8') < 32 || !jwtSecret.trim()) {
    throw new Error('JWT_SECRET phải chứa ít nhất 32 byte ngẫu nhiên.');
  }
  const jwtIssuer = env.JWT_ISSUER?.trim();
  const jwtAudience = env.JWT_AUDIENCE?.trim();
  if (!jwtIssuer || !jwtAudience) throw new Error('JWT_ISSUER và JWT_AUDIENCE là bắt buộc.');
  return { mongoUri, jwtSecret, jwtIssuer, jwtAudience, expiresIn: 7200 };
}

// INT-03 uses this entry point when mounting business routes at startup.
export function loadBusinessConfig(env = process.env) {
  return { ...loadConfig(env), ...loadAuthConfig(env) };
}
