import { createContext, useContext, useCallback, useMemo, useEffect } from 'react';

const CurrencyContext = createContext(null);

/**
 * Prices are quoted in Mauritian rupees, full stop.
 *
 * The multi-currency picker, live exchange rates and IP detection were all
 * removed. This provider stays so existing consumers (Price, checkout,
 * subscriptions) keep their contract without a sweeping refactor.
 */
const CURRENCY = 'MUR';
const SYMBOL = 'Rs';
const LEGACY_LS_KEY = 'vp_selected_currency';

export const CurrencyProvider = ({ children }) => {
  // Left over from the old picker: a returning visitor could still have e.g.
  // 'USD' stored, and with no picker they would be stuck seeing dollars.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_LS_KEY);
    } catch {
      // private mode / storage disabled — nothing to clean up
    }
  }, []);

  // Amounts are already in MUR, so there is nothing to convert.
  const convert = useCallback((murAmount) => {
    if (murAmount === null || murAmount === undefined || Number.isNaN(murAmount)) return 0;
    return murAmount;
  }, []);

  const formatPrice = useCallback((murAmount) => {
    if (murAmount === null || murAmount === undefined) return '—';
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(murAmount);
    return `${SYMBOL} ${formatted}`;
  }, []);

  const contextValue = useMemo(() => ({
    selectedCurrency: CURRENCY,
    setCurrency: () => {},
    rates: { [CURRENCY]: 1 },
    loading: false,
    convert,
    formatPrice,
    currencies: [{ code: CURRENCY, label: SYMBOL, name: 'Mauritian Rupee' }],
  }), [convert, formatPrice]);

  return (
    <CurrencyContext.Provider value={contextValue}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside <CurrencyProvider>');
  return ctx;
};
