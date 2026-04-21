/**
 * Export an array of objects to a CSV file download.
 */
export function exportToCsv(filename, rows, columns = null) {
  if (!rows || !rows.length) return;

  const headers = columns || Object.keys(rows[0]);
  const escape = (val) => {
    if (val == null) return '';
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const csvContent = [
    headers.map(escape).join(','),
    ...rows.map(row => headers.map(h => escape(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export segmented customer list as CSV
 */
export function exportCustomersCsv(customers) {
  const rows = customers.map(c => ({
    customer_id: c.id,
    segment: c.segment,
    orders: c.orders,
    revenue: c.revenue.toFixed(2),
    recency_days: c.recency,
    last_purchase: c.lastDate instanceof Date
      ? c.lastDate.toISOString().slice(0, 10)
      : c.lastDate,
  }));
  exportToCsv('customer_segments.csv', rows);
}
