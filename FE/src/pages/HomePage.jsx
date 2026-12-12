import { useState } from 'react';
import { getHealth } from '../api/healthApi.js';
import ErrorMessage from '../components/common/ErrorMessage.jsx';

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckHealth() {
    setLoading(true);
    setError('');
    setHealth(null);

    try {
      const result = await getHealth();
      setHealth(result);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Bộ khung Full-stack</h1>
      <p>React + Axios → Express → Mongoose. Chưa triển khai nghiệp vụ.</p>
      <button type="button" onClick={handleCheckHealth} disabled={loading}>
        {loading ? 'Đang kiểm tra...' : 'Kiểm tra Backend'}
      </button>
      {loading && <p role="status">Đang gửi request đến Backend...</p>}
      {error && <ErrorMessage message={error} onRetry={handleCheckHealth} />}
      {health && (
        <section aria-live="polite">
          <h2>Kết quả health check</h2>
          <pre>{JSON.stringify(health, null, 2)}</pre>
          <p>Server hoạt động không đồng nghĩa MongoDB đã kết nối. Xem trường database.</p>
        </section>
      )}
    </main>
  );
}
