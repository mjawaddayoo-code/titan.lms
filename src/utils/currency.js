// Single source of truth for displaying money in the LMS. The school's
// operating currency is PKR - every fee, salary, voucher, payment and
// finance figure in the app must be formatted through this helper instead
// of a hand-rolled `$${amount}` string, so there is exactly one place to
// change if the currency ever changes again.
//
// Renders as "Rs. 25,000" (no decimals for whole numbers, up to 2 decimals
// otherwise) - matches how fee vouchers/marksheets are written at Pakistani
// schools.
export const formatCurrency = (amount) => {
  const n = Number(amount);
  if (amount === null || amount === undefined || Number.isNaN(n)) return 'Rs. 0';
  const hasFraction = Math.abs(n % 1) > 0.001;
  const formatted = n.toLocaleString('en-PK', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `Rs. ${formatted}`;
};

// Same as formatCurrency but without the "Rs." prefix - for places that
// already render a currency label separately (rare; prefer formatCurrency).
export const formatAmount = (amount) => {
  const n = Number(amount);
  if (amount === null || amount === undefined || Number.isNaN(n)) return '0';
  return n.toLocaleString('en-PK', { maximumFractionDigits: 2 });
};
