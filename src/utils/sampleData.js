/**
 * Sample data generator — 600 realistic rows
 */

const CUSTOMERS = Array.from({ length: 80 }, (_, i) => `CUST${String(i + 1).padStart(3, '0')}`);
const PRODUCTS = ['Electronics', 'Apparel', 'Home & Kitchen', 'Sports', 'Beauty', 'Books', 'Toys'];
const REGIONS = ['North', 'South', 'East', 'West', 'Central'];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDateInLastMonths(months = 12) {
  const now = new Date();
  const past = new Date(now);
  past.setMonth(past.getMonth() - months);
  const diff = now - past;
  return new Date(past.getTime() + Math.random() * diff);
}

function formatDate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function generateSampleData() {
  const rows = [];
  for (let i = 0; i < 600; i++) {
    const customer_id = randomItem(CUSTOMERS);
    const date = formatDate(randomDateInLastMonths(12));
    const revenue = parseFloat(randomBetween(20, 500).toFixed(2));
    const product = randomItem(PRODUCTS);
    const region = randomItem(REGIONS);

    rows.push({ customer_id, date, revenue, product, region });
  }
  return rows;
}

export const SAMPLE_COLS = {
  customer_id: 'customer_id',
  date: 'date',
  revenue: 'revenue',
  product: 'product',
  region: 'region',
};
