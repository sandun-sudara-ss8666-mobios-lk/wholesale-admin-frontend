export const orderStatuses = {
  PENDING: { label: 'Pending', count: 'pendingCount', color: '#92400e', background: '#fef3c7' },
  CONFIRMED: { label: 'Confirmed', count: 'confirmedCount', color: '#1e40af', background: '#dbeafe' },
  PROCESSING: { label: 'Processing', count: 'packagingCount', color: '#5b21b6', background: '#ede9fe' },
  DISPATCHED: { label: 'Dispatched', count: 'outOfDeliveryCount', color: '#155e75', background: '#cffafe' },
  DELIVERED: { label: 'Delivered', count: 'deliveredCount', color: '#166534', background: '#dcfce7' },
  HAND_OVER: { label: 'Cash Handed Over', count: 'handOverCount', color: '#065f46', background: '#a7f3d0' },
  DELIVERY_NOT_COMPLETE: { label: 'Delivery Not Complete', count: 'deliveryNotCompleteCount', color: '#9a3412', background: '#ffedd5' },
  FAILED_TO_DELIVER: { label: 'Failed to Deliver', count: 'failedToDeliverCount', color: '#991b1b', background: '#fee2e2' },
  RETURNED: { label: 'Returned', count: 'returnCount', color: '#9d174d', background: '#fce7f3' },
  CANCELED: { label: 'Cancelled', count: 'canceledCount', color: '#374151', background: '#e5e7eb' },
};

export const orderPages = [
  { status: '', slug: 'all', label: 'All Orders', count: 'totalOrderCount' },
  ...Object.entries(orderStatuses).map(([status, { label, count }]) => ({
    status, label, count, slug: status.toLowerCase().replaceAll('_', '-'),
  })),
];

export const statusOptions = orderPages.slice(1).map(({ status, label }) => ({ value: status, label }));

export function formatStatus(status) {
  return orderStatuses[status]?.label || status?.toLowerCase().replaceAll('_', ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase()) || 'Unknown';
}

const transitions = {
  PENDING: ['CONFIRMED', 'CANCELED'],
  CONFIRMED: ['PROCESSING', 'CANCELED'],
  PROCESSING: ['DISPATCHED'],
  DISPATCHED: ['DELIVERED', 'DELIVERY_NOT_COMPLETE', 'FAILED_TO_DELIVER'],
  DELIVERY_NOT_COMPLETE: ['DISPATCHED', 'FAILED_TO_DELIVER'],
  DELIVERED: ['HAND_OVER', 'RETURNED'],
  HAND_OVER: ['RETURNED'],
  FAILED_TO_DELIVER: ['RETURNED'],
};

export function availableStatuses(status, user) {
  const next = transitions[status] || [];
  if (user?.role === 'admin' && user.roleType === 'admin')
    return next.filter(value => value !== 'CONFIRMED');
  if (user?.role === 'vendor' && user.roleType === 'vendor')
    return next.filter(value => ['CONFIRMED', 'CANCELED'].includes(value));
  return [];
}
