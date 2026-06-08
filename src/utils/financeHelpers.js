export const EXCHANGE_RATES = {
  USD: 1.0,
  EUR: 1.09,
  GBP: 1.27,
  INR: 0.012,
  JPY: 0.0065
};

export const getCurrencySymbol = (code) => {
  switch (code) {
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'INR': return '₹';
    case 'JPY': return '¥';
    default: return '$';
  }
};
