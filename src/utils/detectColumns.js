/**
 * Fuzzy column detection for CSV headers.
 * Strategy:
 *  1. Exact/partial alias match on header names
 *  2. Fallback: scan actual data values to infer column types
 *
 * Returns an object mapping logical column names to actual CSV header keys.
 */

const ALIASES = {
  customer_id: [
    'customer_id','customerid','cust_id','user_id','client_id','customer',
    'userid','user','id','account_id','accountid','buyer_id','contact_id',
  ],
  date: [
    'date','order_date','purchase_date','transaction_date','created_at',
    'orderdate','purchasedate','transactiondate','createdat','time',
    'timestamp','invoice_date','sale_date','day','period',
  ],
  revenue: [
    'revenue','amount','sales','total','price','value','spend',
    'total_amount','order_total','payment','cost','income','earnings',
    'gross','net','subtotal','charge','fee','sum',
  ],
  product: [
    'product','category','item','name','sku','product_name','product_category',
    'productname','item_name','itemname','goods','description','title','type',
    'dept','department','brand','model',
  ],
  region: [
    'region','city','country','state','location','area','zone','territory',
    'market','district','province','county','store','branch','site',
  ],
};

function normalize(str) {
  return str.toLowerCase().replace(/[\s_\-\.]+/g, '_').trim();
}

/** Check if a value looks like a parseable date */
function looksLikeDate(val) {
  if (!val || typeof val !== 'string') return false;
  // ISO dates, common formats
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}/,          // 2024-01-15
    /^\d{2}[\/\-]\d{2}[\/\-]\d{4}/, // 01/15/2024
    /^\d{2}[\/\-]\d{2}[\/\-]\d{2}/, // 01/15/24
    /^[A-Za-z]{3,9}\s+\d{1,2}/,    // Jan 15
    /^\d{10,13}$/,                  // unix timestamp
  ];
  return datePatterns.some(p => p.test(val.trim())) && !isNaN(Date.parse(val.trim()));
}

/** Check if a value looks like a number (possibly with currency symbols) */
function looksLikeNumber(val) {
  if (!val || typeof val !== 'string') return false;
  const cleaned = val.trim().replace(/[$£€¥,\s]/g, '');
  return cleaned.length > 0 && !isNaN(parseFloat(cleaned));
}

/**
 * Score a column header against a list of aliases.
 * Returns 0 (no match) to 2 (exact match).
 */
function scoreHeader(header, aliases) {
  const n = normalize(header);
  for (const alias of aliases) {
    if (n === alias) return 2;
  }
  for (const alias of aliases) {
    if (n.includes(alias) || alias.includes(n)) return 1;
  }
  return 0;
}

/**
 * Auto-detect column types by scanning a sample of rows.
 * Returns { date: header, revenue: header, ... } for types found.
 */
function detectByValues(headers, rows) {
  const SAMPLE = rows.slice(0, 20);
  const result = {};

  for (const header of headers) {
    const values = SAMPLE.map(r => r[header]).filter(Boolean);
    if (!values.length) continue;

    // Check date
    const dateLikes = values.filter(looksLikeDate).length;
    if (dateLikes >= values.length * 0.6 && !result.date) {
      result.date = header;
    }

    // Check revenue (numeric but not all integers that might be IDs)
    const numLikes = values.filter(looksLikeNumber).length;
    if (numLikes >= values.length * 0.7) {
      // Prefer not to pick something that looks like an integer ID
      const allSmallInts = values.every(v => {
        const n = parseFloat(v);
        return Number.isInteger(n) && n < 10000 && String(n).length <= 4;
      });
      if (!allSmallInts && !result.revenue) {
        result.revenue = header;
      }
    }
  }
  return result;
}

/**
 * @param {string[]} headers - Raw CSV headers
 * @param {object[]} rows - First few rows of data (for value-based fallback)
 * @returns {{ customer_id, date, revenue, product, region }}
 */
export function detectColumns(headers, rows = []) {
  const result = {};

  // Pass 1: Score all headers against all alias lists
  for (const [logical, aliases] of Object.entries(ALIASES)) {
    let bestHeader = null;
    let bestScore = 0;

    for (const header of headers) {
      const score = scoreHeader(header, aliases);
      if (score > bestScore) {
        bestScore = score;
        bestHeader = header;
      }
    }

    if (bestScore > 0) {
      result[logical] = bestHeader;
    }
  }

  // Pass 2: Value-based fallback for missing critical columns
  if (!result.date || !result.revenue) {
    const valueBased = detectByValues(headers, rows);
    if (!result.date && valueBased.date) result.date = valueBased.date;
    if (!result.revenue && valueBased.revenue) result.revenue = valueBased.revenue;
  }

  // Pass 3: Last resort — if still missing revenue, pick first purely numeric column
  if (!result.revenue && rows.length > 0) {
    for (const header of headers) {
      if (result.date === header || result.customer_id === header) continue;
      const sample = rows.slice(0, 10).map(r => r[header]).filter(Boolean);
      if (sample.length > 0 && sample.every(looksLikeNumber)) {
        result.revenue = header;
        break;
      }
    }
  }

  // Pass 4: Last resort — first date-parseable column for date
  if (!result.date && rows.length > 0) {
    for (const header of headers) {
      if (result.revenue === header || result.customer_id === header) continue;
      const sample = rows.slice(0, 10).map(r => r[header]).filter(Boolean);
      if (sample.length > 0 && sample.filter(looksLikeDate).length >= sample.length * 0.5) {
        result.date = header;
        break;
      }
    }
  }

  return result;
}

/**
 * Returns true if the column mapping has at least revenue OR date detected.
 * We are lenient — partial mappings still allow useful charts.
 */
export function isValidMapping(cols) {
  return !!(cols.revenue || cols.date);
}
