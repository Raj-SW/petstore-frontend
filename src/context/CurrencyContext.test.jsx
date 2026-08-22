import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CurrencyProvider, useCurrency } from './CurrencyContext';

const Probe = () => {
  const { selectedCurrency, formatPrice, convert, loading, currencies } = useCurrency();
  return (
    <div>
      <span data-testid="code">{selectedCurrency}</span>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="count">{currencies.length}</span>
      <span data-testid="fmt">{formatPrice(1250)}</span>
      <span data-testid="conv">{convert(1250)}</span>
      <span data-testid="nullish">{formatPrice(null)}</span>
    </div>
  );
};

const setup = () => render(<CurrencyProvider><Probe /></CurrencyProvider>);

describe('CurrencyContext (MUR only)', () => {
  beforeEach(() => localStorage.clear());

  it('always reports MUR', () => {
    setup();
    expect(screen.getByTestId('code').textContent).toBe('MUR');
  });

  it('ignores a stale foreign currency left in localStorage by the old picker', () => {
    localStorage.setItem('vp_selected_currency', 'USD');
    setup();
    expect(screen.getByTestId('code').textContent).toBe('MUR');
    // and clears it, so it cannot resurface
    expect(localStorage.getItem('vp_selected_currency')).toBeNull();
  });

  it('formats as "Rs" with no decimals', () => {
    setup();
    expect(screen.getByTestId('fmt').textContent).toBe('Rs 1,250');
  });

  it('convert is a pass-through — amounts are already MUR', () => {
    setup();
    expect(screen.getByTestId('conv').textContent).toBe('1250');
  });

  it('renders an em dash for a missing price', () => {
    setup();
    expect(screen.getByTestId('nullish').textContent).toBe('—');
  });

  it('never loads — there are no rates to fetch', () => {
    setup();
    expect(screen.getByTestId('loading').textContent).toBe('false');
  });

  it('exposes exactly one currency', () => {
    setup();
    expect(screen.getByTestId('count').textContent).toBe('1');
  });
});
