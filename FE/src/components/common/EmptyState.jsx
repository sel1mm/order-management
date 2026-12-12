import "./stateMessage.css";

export default function EmptyState({ message, actionLabel, onAction }) {
  const displayMessage =
    typeof message === 'string' && message.trim()
      ? message
      : 'Chưa có dữ liệu để hiển thị.';

  return (
    <section className="ui-empty-state" role="status" aria-live="polite">
      <p>{displayMessage}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          className="ui-empty-state__action"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}
