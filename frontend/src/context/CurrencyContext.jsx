import React, { createContext, useState, useContext, useCallback, useMemo } from 'react';

const CurrencyContext = createContext();

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
    return context;
};

const CURRENCIES = {
    USD: { symbol: '$', code: 'USD', rate: 1, locale: 'en-US' },
    INR: { symbol: '₹', code: 'INR', rate: 83.25, locale: 'en-IN' },
    EUR: { symbol: '€', code: 'EUR', rate: 0.92, locale: 'de-DE' },
    GBP: { symbol: '£', code: 'GBP', rate: 0.79, locale: 'en-GB' },
};

export const formatCurrency = (amount, currencyCode = 'USD') => {
    const config = CURRENCIES[currencyCode] || CURRENCIES.USD;
    const converted = Number(amount) * config.rate;

    if (Math.abs(converted) >= 1e12) return `${config.symbol}${(converted / 1e12).toFixed(2)}T`;
    if (Math.abs(converted) >= 1e9) return `${config.symbol}${(converted / 1e9).toFixed(2)}B`;
    if (Math.abs(converted) >= 1e6) return `${config.symbol}${(converted / 1e6).toFixed(2)}M`;

    return converted.toLocaleString(config.locale, {
        style: 'currency',
        currency: config.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: converted < 1 ? 6 : 2,
    });
};

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrencyState] = useState(() => {
        return localStorage.getItem('xpay_currency') || 'USD';
    });

    const setCurrency = useCallback((code) => {
        setCurrencyState(code);
        localStorage.setItem('xpay_currency', code);
    }, []);

    const fmt = useCallback(
        (amount) => formatCurrency(amount, currency),
        [currency]
    );

    const config = CURRENCIES[currency] || CURRENCIES.USD;

    const value = useMemo(() => ({
        currency,
        setCurrency,
        formatCurrency: fmt,
        symbol: config.symbol,
        rate: config.rate,
        availableCurrencies: Object.keys(CURRENCIES),
        currencyConfigs: CURRENCIES,
    }), [currency, setCurrency, fmt, config]);

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
};
