import { useEffect, useState } from 'react';

export default function ProductImage({ src, alt, className = '', ...props }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  let safeSource = /^\/images\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|jpg|jpeg|png|webp)$/.test(src ?? '');
  if (!safeSource && src) {
    try {
      const url = new URL(src);
      safeSource = url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
    } catch { /* Untrusted or unfinished form input uses the local fallback. */ }
  }
  return <img {...props} className={className} src={!safeSource || failed ? '/images/products/fallback.svg' : src}
    alt={alt} loading="lazy" onError={(event) => {
      if (!failed) setFailed(true);
      else event.currentTarget.onerror = null;
    }} />;
}
