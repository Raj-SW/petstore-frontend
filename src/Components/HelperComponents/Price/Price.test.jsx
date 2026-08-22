import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CurrencyProvider } from '../../../context/CurrencyContext';
import Price from './Price';

const renderPrice = (props) =>
  render(<CurrencyProvider><Price {...props} /></CurrencyProvider>);

describe('Price', () => {
  it('renders a MUR amount with the Rs symbol and thousands separator', () => {
    renderPrice({ amount: 1250 });
    expect(screen.getByText('Rs 1,250')).toBeInTheDocument();
  });

  it('rounds to whole rupees — the shop does not quote cents', () => {
    renderPrice({ amount: 1250.6 });
    expect(screen.getByText('Rs 1,251')).toBeInTheDocument();
  });

  it('renders an em dash when the amount is missing', () => {
    const { container } = renderPrice({ amount: null });
    expect(container.textContent).toBe('—');
  });

  it('renders an em dash for undefined rather than "Rs NaN"', () => {
    const { container } = renderPrice({ amount: undefined });
    expect(container.textContent).toBe('—');
  });

  it('renders Rs 0 for a free item — zero is a price, not a missing one', () => {
    renderPrice({ amount: 0 });
    expect(screen.getByText('Rs 0')).toBeInTheDocument();
  });

  it('applies the className to the wrapping span', () => {
    const { container } = renderPrice({ amount: 500, className: 'checkout-total' });
    expect(container.querySelector('span.checkout-total')).toBeTruthy();
  });
});
