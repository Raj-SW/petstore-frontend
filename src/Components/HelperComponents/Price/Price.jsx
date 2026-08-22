/**
 * Price — renders an amount as a Mauritian rupee price.
 *
 * Props:
 *   amount    {number}  Price in MUR
 *   className {string}  Optional CSS class on the wrapping <span>
 *
 * Example:
 *   <Price amount={product.price} />
 */
import { useCurrency } from '../../../context/CurrencyContext';

const Price = ({ amount, className = '' }) => {
  const { formatPrice } = useCurrency();

  if (amount === null || amount === undefined) {
    return <span className={className}>—</span>;
  }

  return <span className={className}>{formatPrice(amount)}</span>;
};

export default Price;
