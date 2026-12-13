import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { loadBusinessConfig } from '../src/config/env.js';
import { createAdmin } from '../src/services/authService.js';
import { validateRegisterInput } from '../src/validators/authValidator.js';
import { AppError } from '../src/utils/appError.js';

try {
  // Credentials are accepted through temporary environment variables only,
  // never command arguments, echoed prompts or hardcoded defaults.
  if (process.argv.length !== 2) throw new Error('Command arguments are not accepted');
  const input = { name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
  delete process.env.ADMIN_PASSWORD;
  validateRegisterInput(input);
  const config = loadBusinessConfig();
  await connectDatabase(config.mongoUri);
  await createAdmin(input);
  console.log('Đã tạo tài khoản ADMIN.');
} catch (error) {
  console.error(error instanceof AppError && error.code === 'EMAIL_EXISTS'
    ? 'Email đã tồn tại. Không thay đổi tài khoản hiện có.'
    : 'Không thể tạo ADMIN. Kiểm tra cấu hình, kết nối DB và ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD.');
  process.exitCode = 1;
} finally {
  delete process.env.ADMIN_PASSWORD;
  await disconnectDatabase();
}
