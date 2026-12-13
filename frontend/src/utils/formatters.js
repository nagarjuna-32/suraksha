export const formatCurrency = (amount, currency = '₹') => {
  const num = Number(amount || 0);
  return `${currency} ${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

export const formatDate = (dateString, includeTime = false) => {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;

    const options = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {})
    };
    return d.toLocaleDateString('en-IN', options);
  } catch (e) {
    return dateString;
  }
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Paid':
    case 'Fully Dispatched':
    case 'Optimal Stock':
    case 'active':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-500/20';
    case 'Partially Paid':
    case 'Partially Dispatched':
    case 'Low Stock':
      return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-500/20';
    case 'Unpaid':
    case 'Cancelled':
    case 'Out of Stock':
    case 'inactive':
      return 'bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-500/20';
    case 'Pending':
      return 'bg-sky-50 text-sky-700 border-sky-200 ring-1 ring-sky-500/20';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};
