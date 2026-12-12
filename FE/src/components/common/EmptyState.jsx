import "./stateMessage.css";

export default function EmptyState({ message, actionLabel, onAction }) {
  return (
    <section className="ui-empty-state">
      <p>{message}</p>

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
