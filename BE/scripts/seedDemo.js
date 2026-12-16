import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import User from '../src/models/userModel.js';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';

export function assertSeedUri(uri) {
  if (process.env.NODE_ENV === 'production') throw new Error('Không seed trong production.');
  let parsed;
  try { parsed = new URL(uri); } catch { throw new Error('Seed yêu cầu MongoDB local được cho phép.'); }
  if (parsed.protocol !== 'mongodb:' || !['localhost', '127.0.0.1'].includes(parsed.hostname)
    || parsed.port !== '27017' || parsed.pathname !== '/order_management'
    || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Seed chỉ được chạy trên localhost:27017/order_management.');
  }
}
const id = (type, index) => new mongoose.Types.ObjectId(`d3e02026${type}${index.toString(16).padStart(14, '0')}`);
const foods = ['Cơm gà', 'Cơm sườn', 'Phở bò', 'Bún chả', 'Bánh mì', 'Mì xào', 'Bún bò', 'Cơm cá', 'Gỏi cuốn', 'Chả giò', 'Bánh cuốn', 'Xôi gà', 'Cháo thịt', 'Bún thịt nướng', 'Cơm chay'];
const drinks = ['Trà đào', 'Trà chanh', 'Cà phê đen', 'Cà phê sữa', 'Nước cam', 'Sinh tố xoài', 'Trà sen', 'Sữa đậu nành', 'Nước dừa', 'Trà sữa', 'Cacao', 'Sữa tươi', 'Nước chanh', 'Trà gừng', 'Nước suối'];
const imageNames = ['com-ga', 'com-suon', 'pho-bo', 'bun-cha', 'banh-mi', 'mi-xao', 'bun-bo', 'com-ca', 'goi-cuon', 'cha-gio', 'banh-cuon', 'xoi-ga', 'chao-thit', 'bun-thit-nuong', 'com-chay', 'tra-dao', 'tra-chanh', 'ca-phe-den', 'ca-phe-sua', 'nuoc-cam', 'sinh-to-xoai', 'tra-sen', 'sua-dau-nanh', 'nuoc-dua', 'tra-sua', 'cacao', 'sua-tuoi', 'nuoc-chanh', 'tra-gung', 'nuoc-suoi'];

export async function seedDemo({ uri, password }) {
  assertSeedUri(uri);
  if (typeof password !== 'string' || password.length < 8 || password.length > 72 || Buffer.byteLength(password) > 72) {
    throw new Error('Cần DEMO_PASSWORD hợp lệ trong env local, không có mật khẩu mặc định.');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    if (mongoose.connection.name !== 'order_management') throw new Error('Sai database seed.');
    await Promise.all([User.init(), Product.init(), Order.init()]);
    const users = Array.from({ length: 11 }, (_, index) => ({
      _id: id('01', index), name: index === 0 ? 'Quản trị demo' : `Khách demo ${index}`,
      email: `demo.${index}@order-management.example.test`, role: index === 0 ? 'ADMIN' : 'USER',
    }));
    const products = [...foods, ...drinks].map((name, index) => ({
      _id: id('02', index), name, description: `Món demo: ${name}`, category: index < 15 ? 'FOOD' : 'DRINK',
      price: index < 15 ? 35000 + (index % 5) * 5000 : 15000 + (index % 5) * 5000,
      imageUrl: `/images/products/${imageNames[index]}.jpg`, isActive: true, isAvailable: index !== 14 && index !== 29,
    }));
    // Preflight collisions before any write; only verified seed product images may change.
    for (const user of users) {
      const existing = await User.findOne({ $or: [{ _id: user._id }, { email: user.email }] });
      if (existing && (String(existing._id) !== String(user._id) || existing.email !== user.email || existing.role !== user.role)) throw new Error('Seed user collision; không ghi đè.');
    }
    for (const product of products) {
      const existing = await Product.findById(product._id);
      if (existing && (existing.name !== product.name || existing.description !== product.description
        || existing.category !== product.category)) throw new Error('Seed product collision; không ghi đè.');
    }
    const orders = Array.from({ length: 60 }, (_, index) => {
      const product = products[index % 14];
      const quantity = index % 3 + 1;
      const status = index < 25 ? 'PENDING' : index < 45 ? 'CONFIRMED' : index < 55 ? 'CANCELLED' : 'REJECTED';
      return { _id: id('03', index), userId: users[index % 10 + 1]._id,
        items: [{ productId: product._id, productName: product.name, unitPrice: product.price, quantity, subtotal: product.price * quantity }],
        totalAmount: product.price * quantity, note: `Đơn demo ${index + 1} — dùng tại quầy`, status,
        __v: status === 'PENDING' ? 0 : 1, createdAt: new Date(Date.UTC(2026, 11, 12, 8, index)), updatedAt: new Date(Date.UTC(2026, 11, 12, 9, index)) };
    });
    for (const order of orders) {
      const existing = await Order.findById(order._id);
      if (existing && (String(existing.userId) !== String(order.userId) || existing.note !== order.note)) throw new Error('Seed order collision; không ghi đè.');
    }
    for (const user of users) {
      const existing = await User.findById(user._id).select('+passwordHash');
      if (!existing) await User.create({ ...user, passwordHash: await bcrypt.hash(password, 12) });
      else if (!await bcrypt.compare(password, existing.passwordHash)) {
        // Only preflight-verified local DEMO identities; preserve all other fields.
        await User.collection.updateOne({ _id: user._id, email: user.email, role: user.role,
          passwordHash: existing.passwordHash }, { $set: { passwordHash: await bcrypt.hash(password, 12) } });
      }
    }
    for (const product of products) {
      if (!await Product.exists({ _id: product._id })) await Product.create(product);
      else {
        // Native collection update deliberately preserves timestamps and every other field.
        await Product.collection.updateOne({
          _id: product._id, name: product.name, description: product.description,
          category: product.category, imageUrl: `/images/products/${imageNames[products.indexOf(product)]}.svg`,
        }, { $set: { imageUrl: product.imageUrl } });
      }
    }
    for (const order of orders) if (!await Order.exists({ _id: order._id })) await Order.create(order);
    const counts = { users: await User.countDocuments({ _id: { $in: users.map((entry) => entry._id) } }), products: await Product.countDocuments({ _id: { $in: products.map((entry) => entry._id) } }), orders: await Order.countDocuments({ _id: { $in: orders.map((entry) => entry._id) } }) };
    console.log(JSON.stringify({ database: 'order_management', seedOwned: counts, policy: 'insert missing; update verified local DEMO password hashes and legacy seed images only; no deletes' }));
    return counts;
  } finally { await mongoose.disconnect(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await seedDemo({ uri: process.env.MONGODB_URI, password: process.env.DEMO_PASSWORD }); }
  catch { console.error('Seed thất bại; kiểm tra DB local, DEMO_PASSWORD và collision. Không xóa/ghi đè dữ liệu.'); process.exitCode = 1; }
}
