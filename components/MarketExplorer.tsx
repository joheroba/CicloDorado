import React, { useState, useEffect } from 'react';
import { MapPinIcon, NewspaperIcon, StarIcon, ShieldCheckIcon, ShoppingCartIcon } from './IconComponents';
import Alert from './Alert';
import type { PawnShop } from '../types';
import { StarRating } from './IconComponents';

// --- Types ---
interface NewsArticle {
    id: number;
    title: string;
    source: string;
    summary: string;
    category: 'Análisis de Mercado' | 'Consejo Estratégico' | 'Noticia Local';
    date: string;
}

// --- Simulated API Calls ---
const fetchNews = (): Promise<NewsArticle[]> => {
    // ... (News data remains the same)
    const newsData: NewsArticle[] = [
         { id: 1, title: 'Análisis Semanal: ¿Conviene el oro como refugio ante la inflación actual?', source: 'Bloomberg Línea', summary: 'El oro muestra volatilidad pero se mantiene como una opción fuerte para inversionistas...', category: 'Análisis de Mercado', date: 'hace 1 hora' },
         { id: 2, title: 'Estrategia Clave: Cómo negociar la mejor tasación para tus joyas', source: 'Finanzas Personales Perú', summary: 'No acepte la primera oferta. Expertos recomiendan visitar al menos tres establecimientos...', category: 'Consejo Estratégico', date: 'hace 5 horas' },
         { id: 3, title: 'SBS alerta sobre prestamistas informales que operan bajo fachada de joyerías', source: 'Gestión', summary: 'La Superintendencia de Banca y Seguros advierte sobre el aumento de estafas...', category: 'Noticia Local', date: 'hace 1 día' },
    ];
    return new Promise(resolve => setTimeout(() => resolve(newsData), 1000));
};

const fetchNearbyPawnShops = (coords: GeolocationCoordinates): Promise<PawnShop[]> => {
     const sampleData: PawnShop[] = [
        { id: 'ps4', name: 'Mi Tío Empeños y Joyas', address: 'Av. Arequipa 456, Lince', rating: 4.8, reviewCount: 152, distance: '2.1 km', isVerified: true, dailyRate: 215.50, specialOffer: 'Tasa de interés reducida este mes' },
        { id: 'ps1', name: 'PrestaMax Centro Cívico', address: 'Av. Garcilaso de la Vega 1351, Lima', rating: 4.5, reviewCount: 89, distance: '0.8 km', isVerified: true, dailyRate: 212.75, specialOffer: 'Tasación gratuita sin compromiso' },
        { id: 'ps2', name: 'Inversiones La Perlita', address: 'Jr. de la Unión 845, Lima', rating: 4.2, reviewCount: 213, distance: '1.2 km' },
        { id: 'ps3', name: 'Cash Express Wilson', address: 'Av. Wilson 987, Lima', rating: 3.9, reviewCount: 45, distance: '1.5 km' },
    ];
    return new Promise(resolve => setTimeout(() => resolve(sampleData.sort((a, b) => (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0))), 1500));
}

// --- Sub-components ---
const NewsCard: React.FC<{ article: NewsArticle }> = ({ article }) => (
    <div className="bg-gray-700/50 p-4 rounded-lg">
        <span className="text-xs text-amber-300 font-semibold">{article.category}</span>
        <h4 className="font-bold text-white mt-1">{article.title}</h4>
        <p className="text-xs text-gray-400 mt-2">{article.summary}</p>
        <p className="text-xs text-gray-500 mt-3">{article.source} - {article.date}</p>
    </div>
);

const PawnShopCard: React.FC<{ shop: PawnShop; onBuyClick: () => void; }> = ({ shop, onBuyClick }) => (
    <div className={`p-4 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between border ${shop.isVerified ? 'bg-amber-900/10 border-amber-500/30' : 'bg-gray-700/50 border-gray-700'}`}>
        <div className="flex-grow">
            <div className="flex items-center space-x-3">
              <h4 className="font-bold text-white">{shop.name}</h4>
              {shop.isVerified && <ShieldCheckIcon className="w-5 h-5 text-amber-400 flex-shrink-0" />}
            </div>
            <p className="text-sm text-gray-400 mt-1">{shop.address}</p>
             <div className="flex items-center mt-2">
                <StarRating rating={shop.rating} />
                <span className="text-xs text-gray-500 ml-2">({shop.reviewCount} reseñas)</span>
            </div>
        </div>
        <div className="text-left sm:text-right flex-shrink-0 ml-0 sm:ml-4 mt-4 sm:mt-0 space-y-2">
           {shop.isVerified ? (
                <div>
                    <p className="text-xs text-gray-400">Tasación Hoy (S/g)</p>
                    <p className="text-lg font-bold text-green-400">{shop.dailyRate?.toFixed(2)}</p>
                    <p className="text-xs text-amber-300 mt-1">{shop.specialOffer}</p>
                     <button onClick={onBuyClick} className="mt-2 flex items-center justify-center w-full sm:w-auto px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-md transition-colors text-xs font-semibold">
                        <ShoppingCartIcon className="w-4 h-4 mr-1.5"/>
                        Comprar Oro
                    </button>
                </div>
            ) : (
                 <p className="text-sm font-bold text-gray-300">{shop.distance}</p>
            )}
        </div>
    </div>
);

// --- Main Component ---
const MarketExplorer: React.FC = () => {
    const [news, setNews] = useState<NewsArticle[]>([]);
    const [pawnShops, setPawnShops] = useState<PawnShop[]>([]);
    const [newsLoading, setNewsLoading] = useState(true);
    const [shopsLoading, setShopsLoading] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Purchase Modal State
    const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
    const [selectedShop, setSelectedShop] = useState<PawnShop | null>(null);
    const [gramsToBuy, setGramsToBuy] = useState(1);
    const [purchaseSuccess, setPurchaseSuccess] = useState(false);


    useEffect(() => {
        fetchNews().then(data => {
            setNews(data);
            setNewsLoading(false);
        });
    }, []);

    const handleFindNearby = () => {
        setShopsLoading(true);
        setLocationError(null);
        setPawnShops([]);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchNearbyPawnShops(position.coords).then(data => {
                    setPawnShops(data);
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

    const totalCost = selectedShop?.dailyRate ? gramsToBuy * selectedShop.dailyRate : 0;


    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center">
                    <MapPinIcon className="w-8 h-8 mr-3 text-amber-400" />
                    Explorador de Mercado
                </h2>
                <p className="text-gray-400 mt-1">
                    Encuentre opciones locales y manténgase informado para tomar decisiones estratégicas.
                </p>
            </div>

            {/* Local Pawn Shops Section */}
            <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="partner-list">
                 <h3 className="text-xl font-semibold text-amber-300 mb-4">Localizador de Opciones</h3>
                 <button 
                    onClick={handleFindNearby}
                    disabled={shopsLoading}
                    className="w-full sm:w-auto flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-gray-900 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-500 disabled:cursor-wait transition-colors"
                >
                    {shopsLoading ? 'Buscando...' : 'Buscar Casas de Empeño Cercanas'}
                 </button>
                 
                 {locationError && <Alert type="warning" title="Error de Ubicación" message={locationError} className="mt-4"/>}

                 <div className="mt-5 space-y-3">
                    {shopsLoading && <p className="text-center text-gray-400">Buscando establecimientos en tu zona...</p>}
                    {pawnShops.map(shop => <PawnShopCard key={shop.id} shop={shop} onBuyClick={() => handleOpenPurchaseModal(shop)} />)}
                 </div>
            </div>
            
            {/* Partner Program CTA */}
            <div className="bg-gray-700/50 border border-amber-500/30 p-5 rounded-lg text-center">
                <h4 className="text-lg font-semibold text-amber-300">¿Es dueño de una casa de empeño?</h4>
                <p className="text-gray-400 mt-2 text-sm max-w-2xl mx-auto">Únase a nuestro programa de Socios Verificados para conectar con clientes serios, destacar sus ofertas en tiempo real y agilizar sus operaciones. Aumente su visibilidad y confianza en el mercado.</p>
                <button className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gray-900 rounded-lg shadow-md transition-colors text-sm font-semibold">
                    Conviértase en Socio Verificado
                </button>
            </div>

            {/* News Section */}
            <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="news-feed">
                <h3 className="text-xl font-semibold text-amber-300 mb-4">Noticias del Sector</h3>
                <div className="space-y-4">
                    {newsLoading ? (
                         <p className="text-center text-gray-400">Cargando últimas noticias...</p>
                    ) : (
                        news.map(article => <NewsCard key={article.id} article={article} />)
                    )}
                </div>
            </div>

            {/* Purchase Modal */}
            {isPurchaseModalOpen && selectedShop && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
                        {!purchaseSuccess ? (
                            <>
                                <h3 className="text-lg font-medium leading-6 text-white">Comprar Oro en {selectedShop.name}</h3>
                                <div className="mt-4">
                                    <p className="text-sm text-gray-400">Precio por gramo: <span className="font-bold text-green-400">{selectedShop.dailyRate?.toFixed(2)} S/</span></p>
                                    <div className="mt-4">
                                        <label htmlFor="grams" className="block text-sm font-medium text-gray-300">Cantidad (gramos)</label>
                                        <input
                                            type="number"
                                            id="grams"
                                            value={gramsToBuy}
                                            onChange={(e) => setGramsToBuy(Math.max(1, parseInt(e.target.value) || 1))}
                                            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm"
                                            min="1"
                                        />
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <p className="text-lg font-bold text-white">Costo Total: {totalCost.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</p>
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