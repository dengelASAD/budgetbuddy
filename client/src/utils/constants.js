export const TOKEN_KEY = 'budgetbuddy_token';

export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount) || 0);
