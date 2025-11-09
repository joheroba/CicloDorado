import React, { useState, useEffect } from 'react';
import { MapPinIcon, ShieldCheckIcon, BuildingStorefrontIcon, Cog6ToothIcon } from './IconComponents';
import Alert from './Alert';
import type { PawnShop, PartnerProfile, UserConfig } from '../types';
import PartnerBusinessSetup from './PartnerBusinessSetup';
import PartnerCard from './PartnerCard';
import PartnerSecurity from './PartnerSecurity';
import PawnShopNews from './PawnShopNews';
import { formatCurrency } from './utils';

interface MarketExplorerProps {
    partnerProfile: PartnerProfile | null;
    onPartnerProfileUpdate: (update: Partial<PartnerProfile>) => void;
    userConfig: UserConfig;
}

const fetchNearbyPawnShops = (): Promise<PawnShop[]> => {
     const sampleData: PawnShop[] = [
        { id: 'ps1', name: 'PrestaMax Centro Cívico', address: 'Av. Garcilaso de la Vega 1351, Lima', rating: 4.5, reviewCount: 89, distance: '0.8 km', isVerified: true, dailyRate: 212.75, specialOffer: 'Tasación gratuita sin compromiso' },
        { id: 'ps4', name: 'Mi Tío Empeños y Joyas', address: 'Av. Arequipa 456, Lince', rating: 4.8, reviewCount: 152, distance: '2.1 km', isVerified: true, dailyRate: 215.50, specialOffer: 'Tasa de interés reducida este mes' },
        { id: 'ps2', name: 'Inversiones La Perlita', address: 'Jr. de la Unión 845, Lima', rating: 4.2, reviewCount: 213, distance: '1.2 km', dailyRate: 209.00 },
        { id: 'ps3', name: 'Cash Express Wilson', address: 'Av. Wilson 987, Lima', rating: 3.9, reviewCount: 45, distance: '1.5 km', dailyRate: 211.80 },
    ].sort((a, b) => (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0));
    return new Promise(resolve => setTimeout(() => resolve(sampleData), 1500));
}

// --- Main Component ---
const MarketExplorer: React.FC<MarketExplorerProps> = ({ partnerProfile, onPartnerProfileUpdate, userConfig }) => {
    const [pawnShops, setPawnShops] = useState<PawnShop[]>([]);
    const [shopsLoading, setShopsLoading] = useState(true);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [filteredShops, setFilteredShops] = useState<PawnShop[]>([]);

    const [minRate, setMinRate] = useState('');
    const [maxRate, setMaxRate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Purchase Modal State
    const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
    const [selectedShop, setSelectedShop] = useState<PawnShop | null>(null);
    const [gramsToBuy, setGramsToBuy] = useState(1);
    const [purchaseSuccess, setPurchaseSuccess] = useState(false);

    // Partner Portal Tab State
    const [activePartnerTab, setActivePartnerTab] = useState<'business' | 'security'>('business');

    const handleFindNearby = () => {
        setShopsLoading(true);
        setLocationError(null);
        setPawnShops([]);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchNearbyPawnShops().then(data => {
                    setPawnShops(data);
                    setFilteredShops(data); // Initially show all
                    setShopsLoading(false);
                });
            },
            (error) => {
                console.error("Geolocation error:", error);
                setLocationError("No se pudo obtener la ubicación. Por favor, asegúrese de haber concedido los permisos y vuelva a intentarlo.");
                setShopsLoading(false);
            },
            { timeout: 10000 }
        );
    };

    // Initial load
    useEffect(() => {
        handleFindNearby();
    }, []);

    // Effect to apply filters when minRate, maxRate or searchTerm changes
    useEffect(() => {
        const min = parseFloat(minRate) || 0;
        const max = parseFloat(maxRate) || Infinity;
        const searchLower = searchTerm.toLowerCase();

        const filtered = pawnShops.filter(shop => {
            const rate = shop.dailyRate || 0;
            const rateMatch = rate >= min && rate <= max;

            const searchMatch = searchLower === '' ||
                shop.name.toLowerCase().includes(searchLower) ||
                shop.address.toLowerCase().includes(searchLower);

            return rateMatch && searchMatch;
        });
        setFilteredShops(filtered);
    }, [minRate, maxRate, searchTerm, pawnShops]);


    const handleOpenPurchaseModal = (shop: PawnShop) => {
        setSelectedShop(shop);
        setGramsToBuy(1);
        setPurchaseSuccess(false);
        setIsPurchaseModalOpen(true);
    };

    const handleConfirmPurchase = () => {
        // Simulate purchase
        setPurchaseSuccess(true);
        setTimeout(() => {
            setIsPurchaseModalOpen(false);
        }, 2000);
    };
    
    const handleClearFilters = () => {
        setMinRate('');
        setMaxRate('');
        setSearchTerm('');
    };

    const totalCost = selectedShop?.dailyRate ? gramsToBuy * selectedShop.dailyRate : 0;
    const { currency } = userConfig;
    const inputClasses = "w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500 text-sm";


    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center">
                    <MapPinIcon className="w-8 h-8 mr-3 text-amber-400" />
                    Explorador de Mercado
                </h2>
                <p className="text-gray-400 mt-1">
                    Encuentre opciones locales, manténgase informado y gestione su perfil de socio.
                </p>
            </div>

            {/* Partner Portal Section */}
            {partnerProfile && (
                <div className="bg-gray-900/50 p-5 rounded-lg border border-blue-500/30" data-tour-id="partner-portal">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <h3 className="text-xl font-semibold text-blue-300 flex items-center">
                            <BuildingStorefrontIcon className="w-6 h-6 mr-2" />
                            Portal para Socios: {partnerProfile.businessName || partnerProfile.companyName}
                        </h3>
                        <div className="mt-3 sm:mt-0 border-b sm:border-b-0 border-gray-700">
                             <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                                <button
                                    onClick={() => setActivePartnerTab('business')}
                                    className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm flex items-center ${activePartnerTab === 'business' ? 'border-blue-400 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                                >
                                   <Cog6ToothIcon className="w-5 h-5 mr-1.5"/> Configuración del Negocio
                                </button>
                                <button
                                    onClick={() => setActivePartnerTab('security')}
                                    className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm flex items-center ${activePartnerTab === 'security' ? 'border-blue-400 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                                >
                                   <ShieldCheckIcon className="w-5 h-5 mr-1.5"/> Seguridad
                                </button>
                            </nav>
                        </div>
                    </div>
                    
                    {activePartnerTab === 'business' && (
                       <PartnerBusinessSetup partnerProfile={partnerProfile} onProfileUpdate={onPartnerProfileUpdate} />
                    )}
                    {activePartnerTab === 'security' && (
                        <PartnerSecurity partnerProfile={partnerProfile} onProfileUpdate={onPartnerProfileUpdate} />
                    )}
                </div>
            )}


            {/* Local Pawn Shops Section */}
            <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="partner-list">
                 <h3 className="text-xl font-semibold text-amber-300 mb-4">Localizador de Opciones</h3>
                 
                 {locationError && <Alert type="warning" title="Error de Ubicación" message={locationError} className="mb-4"/>}

                 {/* Filters */}
                 <div className="mb-4 p-4 bg-gray-800/50 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="search" className="block text-sm font-medium text-gray-300 mb-1">Buscar por nombre o dirección</label>
                            <input
                                type="text"
                                id="search"
                                placeholder="Ej: PrestaMax, Av. Arequipa..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Filtrar por Tasación ({currency}/g)</label>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="number"
                                    placeholder="Mín."
                                    value={minRate}
                                    onChange={(e) => setMinRate(e.target.value)}
                                    className={inputClasses}
                                />
                                 <span className="text-gray-500">-</span>
                                <input
                                    type="number"
                                    placeholder="Máx."
                                    value={maxRate}
                                    onChange={(e) => setMaxRate(e.target.value)}
                                    className={inputClasses}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-700/50">
                        <p className="text-sm text-gray-400">{filteredShops.length} resultado(s) encontrado(s).</p>
                        <button onClick={handleClearFilters} className="text-sm text-blue-400 hover:text-blue-300 font-semibold">
                            Limpiar
                        </button>
                    </div>
                 </div>

                 <div className="mt-5 space-y-3">
                    {shopsLoading && <p className="text-center text-gray-400 animate-pulse">Buscando establecimientos en tu zona...</p>}
                    {!shopsLoading && filteredShops.length > 0 && filteredShops.map(shop => {
                      const shouldShowRate = !partnerProfile || partnerProfile.publicProfileSettings.showDailyRate;
                      const shouldShowOffer = !partnerProfile || partnerProfile.publicProfileSettings.showSpecialOffers;
                      const isManagedShop = partnerProfile?.managedPawnShopIds.includes(shop.id);
                      const offer = isManagedShop ? partnerProfile?.specialOffer : shop.specialOffer;
                      
                      return <PartnerCard 
                                key={shop.id} 
                                shop={{
                                  ...shop,
                                  dailyRate: shouldShowRate ? shop.dailyRate : undefined,
                                  specialOffer: shouldShowOffer ? offer : undefined
                                }} 
                                onSelect={() => handleOpenPurchaseModal(shop)} 
                                userCurrency={currency}
                             />
                    })}
                    {!shopsLoading && filteredShops.length === 0 && (
                         <p className="text-center text-gray-500 py-4">No se encontraron socios que coincidan con los filtros.</p>
                    )}
                 </div>
            </div>
            

            {/* News Section */}
            <PawnShopNews />

            {/* Purchase Modal */}
            {isPurchaseModalOpen && selectedShop && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
                        {!purchaseSuccess ? (
                            <>
                                <h3 className="text-lg font-medium leading-6 text-white">Comprar Oro en {selectedShop.name}</h3>
                                <div className="mt-4">
                                    <p className="text-sm text-gray-400">Precio por gramo: <span className="font-bold text-green-400">{formatCurrency(selectedShop.dailyRate || 0, currency)}</span></p>
                                    <div className="mt-4">
                                        <label htmlFor="grams" className="block text-sm font-medium text-gray-300">Cantidad (gramos)</label>
                                        <input
                                            type="number"
                                            id="grams"
                                            value={gramsToBuy}
                                            onChange={(e) => setGramsToBuy(Math.max(1, parseInt(e.target.value) || 1))}
                                            className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500"
                                            min="1"
                                        />
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <p className="text-lg font-bold text-white">Costo Total: {formatCurrency(totalCost, currency)}</p>
                                    </div>
                                </div>
                                <div className="mt-6 sm:flex sm:flex-row-reverse">
                                    <button
                                        type="button"
                                        onClick={handleConfirmPurchase}
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm"
                                    >
                                        Confirmar Compra
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsPurchaseModalOpen(false)}
                                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-500 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-white hover:bg-gray-600 sm:mt-0 sm:w-auto sm:text-sm"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center">
                                <ShieldCheckIcon className="w-16 h-16 mx-auto text-green-400" />
                                <h3 className="mt-4 text-lg font-medium text-white">Compra Exitosa</h3>
                                <p className="mt-2 text-sm text-gray-400">La transacción ha sido simulada exitosamente. El activo será añadido a tu bóveda.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MarketExplorer;