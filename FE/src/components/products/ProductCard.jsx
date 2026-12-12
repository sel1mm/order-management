import { useEffect, useState } from 'react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './ProductCard.css';

export default function ProductCard({
  product,
  role = 'PUBLIC',
  quantity = 0,
  onAdd,
  onLogin,
  onManage,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = product.imageUrl ?? '';
  const isAvailable = product.isActive === true && product.isAvailable === true;

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  function handleAdd() {
    if (role === 'USER' && isAvailable && onAdd) onAdd(product);
  }

  return (
    <article className="product-card" aria-labelledby={`product-card-${product.id}-name`}>
      <div className="product-card__image-frame">
        {imageUrl && !imageFailed
          ? <img className="product-card__image" src={imageUrl} alt={product.name} loading="lazy"
            onError={() => setImageFailed(true)} />
          : <div className="product-card__image-fallback" role="img" aria-label={`Chưa có ảnh cho ${product.name}`}>
            Chưa có ảnh
          </div>}
      </div>

      <div className="product-card__content">
        <h3 className="product-card__name" id={`product-card-${product.id}-name`}>{product.name}</h3>
        {product.description && <p className="product-card__description">{product.description}</p>}
        <p className="product-card__price">{formatCurrency(product.price)}</p>
        <p className={`product-card__availability${isAvailable ? '' : ' product-card__availability--paused'}`}>
          {isAvailable ? 'Còn bán' : product.isActive ? 'Tạm ngừng bán' : 'Đã ngừng kinh doanh'}
        </p>

        {role === 'USER' && <div className="product-card__actions">
          <button className="ui-button ui-button--primary" type="button" onClick={handleAdd}
            disabled={!isAvailable || !onAdd}>
            Thêm vào giỏ
          </button>
          {Number.isSafeInteger(quantity) && quantity > 0
            && <span className="product-card__quantity">Trong giỏ: {quantity}</span>}
        </div>}

        {role === 'ADMIN' && (onManage
          ? <button className="ui-button ui-button--secondary" type="button" onClick={() => onManage(product)}>
            Quản lý món
          </button>
          : <a className="ui-button ui-button--secondary product-card__link" href="/admin/products">Quản lý món</a>)}

        {role !== 'USER' && role !== 'ADMIN' && isAvailable && (onLogin
          ? <button className="ui-button ui-button--primary" type="button" onClick={onLogin}>
            Đăng nhập để đặt món
          </button>
          : <a className="ui-button ui-button--primary product-card__link" href="/login">Đăng nhập để đặt món</a>)}
      </div>
    </article>
  );
}
