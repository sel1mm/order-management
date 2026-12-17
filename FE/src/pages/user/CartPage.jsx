import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { getProduct } from "../../api/productApi.js";
import {
  readAttempt,
  saveAttempt,
  clearAttempt,
} from "../../contexts/checkoutAttemptStorage.js";
import { createOrder, createGuestOrder } from "../../api/orderApi.js";
import {
  createGuestToken,
  saveGuestOrder,
} from "../../contexts/guestOrderStorage.js";
import { previewVoucher } from "../../api/voucherApi.js";
import { useCart } from "../../contexts/CartContext.jsx";
import OrderItemsForm from "../../components/orders/OrderItemsForm.jsx";
import OrderSummary from "../../components/orders/OrderSummary.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import "./CartPage.css";

// getRandomValues is available on plain HTTP LAN; randomUUID may require HTTPS.
function createCheckoutKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function messageIsPriceConflict(failure) {
  return (
    failure.response?.data?.message ===
    "Giá món đã thay đổi. Vui lòng tải lại menu và kiểm tra tổng tiền."
  );
}

function CartDraft({
  items,
  setQuantity,
  setItemNote,
  removeItem,
  completeCheckout,
  identity,
  baseIdentity,
  tableContext,
}) {
  const navigate = useNavigate();
  const guest = (baseIdentity ?? identity) === "guest";
  const [attempt, setAttempt] = useState(() => readAttempt(identity));
  const [storageUnavailable] = useState(() => {
    try {
      localStorage.getItem(`order-management:checkout:v1:${identity}`);
      return false;
    } catch {
      return true;
    }
  });
  useEffect(() => {
    const syncAttempt = (event) => {
      if (
        event.key === `order-management:checkout:v1:${identity}` &&
        !lock.current
      )
        setAttempt(readAttempt(identity));
    };
    window.addEventListener("storage", syncAttempt);
    return () => window.removeEventListener("storage", syncAttempt);
  }, [identity]);
  const [recoveryWarning, setRecoveryWarning] = useState("");
  const itemIds = items
    .map((item) => item.productId)
    .sort()
    .join(",");
  const [products, setProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all(
      itemIds
        .split(",")
        .filter(Boolean)
        .map(async (id) => {
          try {
            return await getProduct(id, { signal: controller.signal });
          } catch (failure) {
            if (failure.response?.status === 404) return null;
            throw failure;
          }
        }),
    )
      .then((result) => {
        if (!controller.signal.aborted) setProducts(result.filter(Boolean));
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "Chưa thể đối chiếu thực đơn. Khi bạn bấm Gửi đơn, hệ thống sẽ kiểm tra lại.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision, itemIds]);
  const [draftItems, setDraftItems] = useState(() =>
    items.map((item) => ({ ...item, quantity: String(item.quantity) })),
  );
  const previousItems = useRef(items);
  useEffect(() => {
    const previous = previousItems.current;
    previousItems.current = items;
    setDraftItems((draft) =>
      items.map((item) => {
        const old = previous.find(
          (entry) => entry.productId === item.productId,
        );
        const current = draft.find(
          (entry) => entry.productId === item.productId,
        );
        return {
          ...item,
          unitPrice: current?.unitPrice ?? item.unitPrice,
          quantity:
            old?.quantity === item.quantity && current
              ? current.quantity
              : String(item.quantity),
          note: old?.note === item.note && current ? current.note : item.note,
        };
      }),
    );
  }, [items]);
  const [note, setNote] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherPreview, setVoucherPreview] = useState(null);
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const noteId = useId();
  const valid =
    draftItems.length > 0 &&
    draftItems.every(
      (item) =>
        /^[0-9]+$/.test(item.quantity) &&
        Number.isSafeInteger(Number(item.quantity)) &&
        Number(item.quantity) >= 1 &&
        Number(item.quantity) <= 99 &&
        (item.note ?? "").trim().length <= 200,
    );
  const summaryItems = valid
    ? draftItems.map((item) => ({
        ...item,
        subtotal: item.unitPrice * Number(item.quantity),
      }))
    : [];
  const totalAmount = summaryItems.reduce(
    (sum, item) => sum + item.subtotal,
    0,
  );

  async function applyVoucher() {
    setVoucherBusy(true);
    setError("");
    setVoucherPreview(null);
    try {
      const result = await previewVoucher(voucherCode.trim(), totalAmount);
      setVoucherCode(result.code);
      setVoucherPreview(result);
      setMessage(
        "Đã áp dụng voucher. Mức giảm sẽ được kiểm tra lại khi gửi đơn.",
      );
    } catch (failure) {
      setError(
        failure.response?.data?.message || "Không áp dụng được voucher.",
      );
    } finally {
      setVoucherBusy(false);
    }
  }

  // function applyDraft(event) {
  //   event.preventDefault();
  //   setMessage('');
  //   if (!valid || note.length > 500) {
  //     setError('Kiểm tra số lượng từ 1 đến 99 và ghi chú tối đa 500 ký tự.');
  //     return;
  //   }
  function changeDraft(next) {
    setDraftItems(next);
    setMessage("");
    try {
      next.forEach((item) => {
        const previous = draftItems.find(
          (entry) => entry.productId === item.productId,
        );
        if (
          item.quantity !== previous?.quantity &&
          /^\d+$/.test(item.quantity) &&
          Number(item.quantity) >= 1 &&
          Number(item.quantity) <= 99
        ) {
          setQuantity(item.productId, Number(item.quantity));
        }
        if (
          item.note !== previous?.note &&
          (item.note ?? "").trim().length <= 200
        )
          setItemNote(item.productId, item.note ?? "");
      });
      setError("");
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  async function checkPrices(snapshot) {
    const latest = await Promise.all(
      snapshot.map(async (item) => {
        try {
          return await getProduct(item.productId);
        } catch (failure) {
          if (failure.response?.status === 404) return null;
          throw failure;
        }
      }),
    );
    if (!active.current) return false;
    setProducts(latest.filter(Boolean));
    const unavailable = snapshot.filter(
      (item, index) => !latest[index]?.isActive || !latest[index]?.isAvailable,
    );
    if (unavailable.length) {
      setError(
        `Món không còn bán: ${unavailable.map((item) => item.productName).join(", ")}. Vui lòng bỏ hoặc thay món trước khi gửi.`,
      );
      return false;
    }
    const changes = snapshot.filter(
      (item, index) => item.unitPrice !== latest[index].price,
    );
    if (!changes.length) return true;
    setDraftItems((current) =>
      current.map((item) => ({
        ...item,
        unitPrice:
          latest.find((product) => product.id === item.productId)?.price ??
          item.unitPrice,
      })),
    );
    setError(
      `Giá đã thay đổi: ${changes
        .map((item) => {
          const product = latest.find((entry) => entry.id === item.productId);
          return `${item.productName}: ${formatCurrency(item.unitPrice)} → ${formatCurrency(product.price)}`;
        })
        .join(
          "; ",
        )}. Vui lòng kiểm tra tổng tiền và bấm Gửi đơn lần nữa nếu đồng ý.`,
    );
    return false;
  }

  function remove(productId) {
    if (!window.confirm("Bỏ món này khỏi giỏ?")) return;
    try {
      removeItem(productId);
      setDraftItems((current) =>
        current.filter((item) => item.productId !== productId),
      );
      setMessage("Đã bỏ món khỏi giỏ.");
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  async function submitOrder() {
    if (lock.current || !valid || loading || attempt) {
      if (attempt)
        setError(
          "Chưa xác định được kết quả đặt hàng. Hãy dùng Thử lại cùng yêu cầu.",
        );
      return;
    }
    if (note.length > 500) {
      setError("Ghi chú tối đa 500 ký tự.");
      return;
    }
    if (
      voucherCode.trim() &&
      (!voucherPreview ||
        voucherPreview.subtotal !== totalAmount ||
        voucherPreview.code !== voucherCode.trim().toUpperCase())
    ) {
      setError("Hãy áp dụng lại voucher sau khi thay đổi mã hoặc tổng tiền.");
      return;
    }
    const current = draftItems.map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }));
    if (
      current.some(
        (item) => !item.product?.isActive || !item.product.isAvailable,
      )
    ) {
      setError("Món không còn khả dụng. Hãy bỏ hoặc thay món trước khi gửi.");
      return;
    }
    if (current.some((item) => item.unitPrice !== item.product.price)) {
      setError(
        "Giá đã thay đổi. Kiểm tra và bấm Áp dụng giá hiện tại trước khi gửi.",
      );
      return;
      // Lock the preflight too: repeated clicks must not race price checks or create attempts.
    }
    lock.current = true;
    setSubmitting(true);
    setError("");
    try {
      if (!(await checkPrices(draftItems))) return;
    } catch {
      if (active.current)
        setError(
          "Không thể kiểm tra giá hiện tại. Vui lòng thử Gửi đơn lại. Chưa gửi đơn đến cửa hàng.",
        );
      return;
    } finally {
      lock.current = false;
      if (active.current) setSubmitting(false);
    }
    if (!active.current) return;
    const existingAttempt = readAttempt(identity);
    if (existingAttempt) {
      setAttempt(existingAttempt);
      setError(
        "Lần đặt trước chưa rõ kết quả. Hãy thử lại lần đặt đó trước khi đặt mới.",
      );
      return;
    }
    const next = {
      version: 1,
      idempotencyKey: createCheckoutKey(),
      createdAt: Date.now(),
      ...(guest ? { guestToken: createGuestToken() } : {}),
      payload: {
        items: draftItems.map(({ productId, quantity, note: itemNote }) => ({
          productId,
          quantity: Number(quantity),
          note: itemNote?.trim() ?? "",
        })),
        note: note.trim(),
        expectedTotalAmount: totalAmount,
        ...(tableContext ? { tableContext: { token: tableContext.token, visitKey: tableContext.visitKey } } : {}),
        ...(voucherPreview ? { voucherCode: voucherPreview.code } : {}),
      },
    };
    setAttempt(next);
    if (!saveAttempt(identity, next))
      setRecoveryWarning(
        "Không thể lưu lần đặt này trên trình duyệt. Đừng đóng hoặc tải lại trang khi chưa rõ kết quả.",
      );
    await sendAttempt(next);
  }

  async function sendAttempt(saved) {
    if (lock.current) return;
    lock.current = true;
    setSubmitting(true);
    setError("");
    try {
      const order = guest
        ? await createGuestOrder(
            saved.payload,
            saved.idempotencyKey,
            saved.guestToken,
          )
        : await createOrder(saved.payload, saved.idempotencyKey);
      if (!active.current) return;
      if (guest) saveGuestOrder(order.id, saved.guestToken);
      clearAttempt(identity);
      setAttempt(null);
      completeCheckout(saved.payload.items);
      navigate(guest ? `/guest/orders/${order.id}` : `/orders/${order.id}`);
    } catch (failure) {
      if (!active.current) return;
      const status = failure.response?.status;
      if (!status || status >= 500)
        setError(
          "Chưa xác định được kết quả đặt hàng. Giữ nguyên lần đặt để thử lại; đừng đặt đơn mới để tránh trùng.",
        );
      else {
        setError(
          failure.response.data?.message ||
            "Không thể gửi đơn. Giỏ hàng được giữ nguyên.",
        );
        // Only definitive pre-insert failures release the immutable attempt.
        const message = failure.response.data?.message;
        if (
          [400, 403, 422].includes(status) ||
          (status === 409 &&
            [
              "Giá món đã thay đổi. Vui lòng tải lại menu và kiểm tra tổng tiền.",
              "Món ăn hiện không khả dụng.",
            ].includes(message))
        ) {
          clearAttempt(identity);
          setAttempt(null);
        }
      }
      if (status === 409 && messageIsPriceConflict(failure)) {
        try {
          await checkPrices(
            saved.payload.items.map((item) => ({
              ...item,
              productName:
                draftItems.find((entry) => entry.productId === item.productId)
                  ?.productName ?? "Món",
              unitPrice: draftItems.find(
                (entry) => entry.productId === item.productId,
              )?.unitPrice,
            })),
          );
        } catch {
          setError(
            "Giá món đã thay đổi. Vui lòng bấm Gửi đơn để kiểm tra lại; đơn chưa được tạo.",
          );
        }
      }
      if (failure.response?.status === 409) setRevision((value) => value + 1);
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submitOrder();
      }}
      noValidate
    >
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {recoveryWarning && <p role="alert">{recoveryWarning}</p>}
      {storageUnavailable && (
        <p role="alert">
          Trình duyệt không cho lưu lần đặt này. Đừng đóng trang khi chưa rõ kết
          quả; gửi lại đơn mới có thể bị trùng.
        </p>
      )}
      {attempt && (
        <section aria-label="Khôi phục đặt hàng">
          {attempt.invalid && (
            <p role="alert">
              Không thể đọc lần đặt trước. Hãy kiểm tra với cửa hàng trước khi
              đặt lại để tránh trùng đơn.
            </p>
          )}
          <p role="alert">
            Chưa xác định được kết quả đặt hàng. Hãy thử lại lần đặt trước để
            tránh tạo thêm đơn.
          </p>
          <button
            type="button"
            className="ui-button"
            disabled={submitting || attempt.invalid}
            onClick={() => sendAttempt(attempt)}
          >
            Thử lại cùng yêu cầu
          </button>
          <button
            type="button"
            className="ui-button"
            disabled={submitting}
            onClick={() => {
              if (
                window.confirm(
                  "Đơn cũ có thể đã được tạo. Bắt đầu yêu cầu mới có nguy cơ đặt trùng. Bạn đã kiểm tra với cửa hàng hoặc trong Đơn của tôi và chấp nhận rủi ro?",
                )
              ) {
                clearAttempt(identity);
                setAttempt(null);
              }
            }}
          >
            Bắt đầu lại (có thể trùng đơn)
          </button>
        </section>
      )}
      {loading && <p role="status">Đang đối chiếu thực đơn...</p>}
      <OrderItemsForm
        draftItems={draftItems}
        products={products}
        disabled={submitting}
        onChange={changeDraft}
        onRemove={remove}
      />
      <label className="ui-field" htmlFor={noteId}>
        Ghi chú (tối đa 500 ký tự)
      </label>
      <textarea
        id={noteId}
        className="ui-input cart-page__note"
        value={note}
        maxLength={500}
        disabled={submitting}
        onChange={(event) => setNote(event.target.value)}
      />
      <label className="ui-field" htmlFor="cart-voucher-code">
        Mã voucher
      </label>
      <div className="cart-page__voucher">
        <input
          id="cart-voucher-code"
          className="ui-input"
          value={voucherCode}
          maxLength={32}
          disabled={submitting || voucherBusy}
          onChange={(event) => {
            setVoucherCode(event.target.value.toUpperCase());
            setVoucherPreview(null);
          }}
        />
        <button
          type="button"
          className="ui-button"
          disabled={submitting || voucherBusy || !voucherCode.trim() || !valid}
          onClick={applyVoucher}
        >
          {voucherBusy ? "Đang kiểm tra…" : "Áp dụng mã"}
        </button>
      </div>
      {voucherPreview && voucherPreview.subtotal !== totalAmount && (
        <p role="status">
          Tổng giỏ đã thay đổi; áp dụng lại voucher để cập nhật mức giảm.
        </p>
      )}
      {valid ? (
        <OrderSummary
          items={summaryItems}
          subtotalAmount={totalAmount}
          discountAmount={
            voucherPreview?.subtotal === totalAmount
              ? voucherPreview.discountAmount
              : 0
          }
          voucher={
            voucherPreview?.subtotal === totalAmount ? voucherPreview : null
          }
          totalAmount={
            totalAmount -
            (voucherPreview?.subtotal === totalAmount
              ? voucherPreview.discountAmount
              : 0)
          }
          note={note}
          priceSource="preview"
        />
      ) : (
        <p role="alert">Số lượng chưa hợp lệ. Chưa thể tính tổng dự kiến.</p>
      )}
      <div className="cart-page__actions">
        <button
          type="submit"
          className="ui-button ui-button--primary"
          disabled={submitting || loading || !valid || !!attempt}
        >
          {submitting ? "Đang kiểm tra và gửi..." : "Gửi đơn"}
        </button>
      </div>
      <p>
        Số lượng và ghi chú món hợp lệ được tự lưu. Giá được kiểm tra khi gửi;
        nếu thay đổi, bạn sẽ được xem lại trước khi xác nhận.
      </p>
      {!guest && (
        <Link className="ui-button ui-button--secondary" to="/orders">
          Đơn của tôi — kiểm tra trước khi gửi lại nếu mất kết nối
        </Link>
      )}
    </form>
  );
}

export default function CartPage() {
  const cart = useCart();
  const { user } = useAuth();
  if (user?.role === "ADMIN")
    return (
      <main className="app-container">
        <h1>Bạn không có quyền</h1>
        <p>Hãy dùng trang quản lý đơn hàng.</p>
        <Link to="/admin/orders">Quản lý đơn</Link>
      </main>
    );
  return (
    <div className="cart-page">
      <h1>Giỏ hàng</h1>
      <p className="ui-lead">
        {cart.identity === "guest"
          ? "Chọn món và đặt ngay, không cần đăng nhập."
          : "Những món yêu thích đã sẵn sàng. Kiểm tra trước khi đặt nhé."}
      </p>
      <Link className="ui-button" to="/">
        Thêm món
      </Link>
      {cart.storageWarning && <p role="alert">{cart.storageWarning}</p>}
      {!cart.items.length && (
        <section className="cart-page__empty">
          <span aria-hidden="true">＋</span>
          <h2>Giỏ hàng đang trống</h2>
          <p>Hãy chọn món từ thực đơn.</p>
          <Link className="ui-button ui-button--primary" to="/">
            Khám phá thực đơn
          </Link>
        </section>
      )}
      {cart.identity && <CartDraft key={cart.identity} {...cart} />}
      <Link className="ui-button ui-button--secondary cart-page__back" to="/">
        Quay lại thực đơn
      </Link>
    </div>
  );
}
