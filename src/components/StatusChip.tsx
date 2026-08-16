export function StatusChip({
  value,
  label,
}: {
  value: string;
  label?: string;
}) {
  return (
    <span className={`status ${value}`}>{label ?? value.replaceAll("_", " ")}</span>
  );
}
