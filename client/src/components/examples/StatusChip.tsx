import StatusChip from '../StatusChip';

export default function StatusChipExample() {
  return (
    <div className="flex flex-wrap gap-3 p-4">
      <StatusChip status="REQUESTED" />
      <StatusChip status="DRIVER_ASSIGNED" />
      <StatusChip status="EN_ROUTE_PICKUP" />
      <StatusChip status="IN_PROGRESS" />
      <StatusChip status="COMPLETED" />
      <StatusChip status="CANCELLED" />
    </div>
  );
}
