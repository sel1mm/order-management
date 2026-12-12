import StatusBadge from "./components/common/StatusBadge";

function App() {
  const statuses = ["PENDING", "CONFIRMED", "CANCELLED", "REJECTED"];

  return (
    <div style={{ padding: "30px" }}>
      <h2>ADM-01 Visual Test</h2>

      {statuses.map((status) => (
        <div
          key={status}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          <span style={{ width: "120px" }}>{status}</span>
          <StatusBadge status={status} />
        </div>
      ))}

      <div style={{ marginTop: "20px" }}>
        <p>Unknown status:</p>
        <StatusBadge status="UNKNOWN" />
      </div>
    </div>
  );
}

export default App;
