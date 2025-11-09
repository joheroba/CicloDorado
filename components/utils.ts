import type { UserConfig } from '../types';

export const formatCurrency = (value: number | undefined, currency: UserConfig['currency']) => {
    if (value === undefined) return 'N/A';
    
    const options: Intl.NumberFormatOptions = {
        style: 'currency',
        currency: currency,
    };
    
    return value.toLocaleString(currency === 'PEN' ? 'es-PE' : 'en-US', options);
};
