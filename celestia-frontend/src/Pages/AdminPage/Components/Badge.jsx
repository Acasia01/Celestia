import { STATUS_COLORS } from "../Constants/statusColours";

export default function Badge({ status }) {
  const s =
    STATUS_COLORS[status] || {
      bg: '#F3F4F6',
      color: '#374151',
    };

  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        padding: '2px 10px',
        borderRadius: 20,
      }}
    >
      {status}
    </span>
  );
}