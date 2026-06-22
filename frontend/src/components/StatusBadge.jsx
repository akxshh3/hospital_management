const STATUS_CLASS = {
  Pending: "status-pending",
  Confirmed: "status-confirmed",
  Completed: "status-completed",
  Cancelled: "status-cancelled",
};

export default function StatusBadge({ status }) {
  const className = STATUS_CLASS[status] || "status-pending";
  return <span className={`status-badge ${className}`}>{status}</span>;
}
