interface IConvertNumberToCurrencyOptions {
  minimumFractionDigits?: number;
}

export const convertNumberToCurrency = (
  amount?: number,
  { minimumFractionDigits = 0 }: IConvertNumberToCurrencyOptions = {}
) => {
  const formattedAmount = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits,
    currencyDisplay: 'narrowSymbol',
  }).format(amount ?? 0);

  return formattedAmount.replace(/(₸)/g, '$1 ');
};
