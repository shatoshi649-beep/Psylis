export interface CardTransaction {
  id: string;
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  cvv: string;
  amount: number;
  type: 'load' | 'charge';
  status: 'success' | 'pending' | 'failed';
  timestamp: string;
  apiKeyRef?: string;
  description: string;
}

export interface PrepaidCard {
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  cvv: string;
  balance: number;
  provider: 'visa' | 'mastercard' | 'amex' | 'generic';
}
