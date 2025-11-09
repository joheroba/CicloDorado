import React from 'react';
import type { PawnShop, UserConfig } from '../types';
import { ShieldCheckIcon, StarRating } from './IconComponents';
import { formatCurrency } from './utils';

interface PartnerCardProps {
  shop: PawnShop;
  onSelect: () => void;
  userCurrency: UserConfig['currency'];
}

const PartnerCard: React.FC<PartnerCardProps> = ({ shop, onSelect, userCurrency }) => {
  return (
    <div className={`p-4 rounded-lg flex flex-col sm:flex-row sm:items-start sm:justify-between border transition-all duration-300 hover:border-amber-400 hover:shadow-lg hover:-translate-y-1 ${shop.isVerified ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-800 border-gray-700'}`}>
      <div className="flex-grow">
        <div className="flex items-center space-x-3">
          <h4 className="font-bold text-white">{shop.name}</h4>
          {shop.isVerified && <ShieldCheckIcon className="w-5 h-5 text-amber-400 flex-shrink-0" title="Socio Verificado" />}
        </div>
        <p className="text-sm text-gray-400 mt-1">{shop.address}</p>
        <div className="flex items-center mt-2">
          <StarRating rating={shop.rating} />
          <span className="text-xs text-gray-500 ml-2">({shop.reviewCount} reseñas)</span>
        </div>
        {shop.isVerified && shop.specialOffer && (
             <p className="text-xs text-amber-300 mt-2">{shop.specialOffer}</p>
        )}
      </div>
      <div className="text-left sm:text-right flex-shrink-0 ml-0 sm:ml-4 mt-4 sm:mt-0 space-y-2">
        {shop.dailyRate !== undefined ? (
          <div>
            <p className="text-xs text-gray-400">Tasación Hoy ({userCurrency}/g)</p>
            <p className="text-lg font-bold text-green-400">{formatCurrency(shop.dailyRate, userCurrency).replace(userCurrency, '').trim()}</p>
          </div>
        ) : (
          <p className="text-sm font-bold text-gray-300">{shop.distance}</p>
        )}
         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
            <button 
              onClick={() => alert('Próximamente: Vista de detalles del socio.')}
              className="w-full sm:w-auto px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md shadow-md transition-colors text-sm font-semibold"
            >
              Detalles
            </button>
            <button 
              onClick={onSelect} 
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-md transition-colors text-sm font-semibold"
            >
              Seleccionar
            </button>
        </div>
      </div>
    </div>
  );
};

export default PartnerCard;