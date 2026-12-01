// Temporary visual fixture, matching the approved prototype. Never use these
// amounts in an order or payment request; the provider/backend must quote those.
export function getCardPaymentPreview(price: number) {
  const installmentCount = 12;
  const installmentCents = Math.ceil(Math.round(price * 100) * 1.12 / installmentCount);
  return {
    installmentCount,
    installment: installmentCents / 100,
    total: installmentCents * installmentCount / 100,
  };
}
