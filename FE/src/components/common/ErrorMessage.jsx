import "./stateMessage.css";

export default function ErrorMessage({ message, onRetry }) {
  const displayMessage =
    typeof message === "string" && message.trim()
      ? message
      : "Đã xảy ra lỗi. Vui lòng thử lại.";

  return (
    <div className="ui-error-message" role="alert">
      <p>{displayMessage}</p>

      {onRetry && (
        <button
          type="button"
          className="ui-error-message__retry"
          onClick={onRetry}
        >
          Thử lại
        </button>
      )}
    </div>
  );
}
