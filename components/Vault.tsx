import React, { useState } from 'react';
import type { Asset, LogisticsRequest, UserConfig, AssetHistoryEvent } from '../types';
import { AssetStatus, ServiceLevel } from '../types';
import { VaultIcon, CheckCircleIcon, ClockIcon, ShieldCheckIcon, ChevronDownIcon } from './IconComponents';
import { formatCurrency } from './utils';

interface VaultProps {
    userConfig: UserConfig;
    onUserConfigUpdate: (update: Partial<UserConfig>) => void;
}

const statusConfig = {
    [AssetStatus.WithUser]: { text: 'Con el Usuario', color: 'text-gray-400', bgColor: 'bg-gray-700' },
    [AssetStatus.InVault]: { text: 'En Bóveda', color: 'text-green-400', bgColor: 'bg-green-900/50' },
    [AssetStatus.InTransit]: { text: 'En Tránsito', color: 'text-blue-400', bgColor: 'bg-blue-900/50' },
};

const AssetHistoryView: React.FC<{ history: AssetHistoryEvent[] }> = ({ history }) => {
    return (
        <div className="mt-4 pt-4 border-t border-gray-600/50">
            <h5 className="text-sm font-semibold text-gray-300 mb-2">Historial del Activo</h5>
            <ul className="space-y-2">
                {history.map((event, index) => (
                    <li key={index} className="flex items-start text-xs">
                         <ClockIcon className="w-3 h-3 mr-2 mt-0.5 text-gray-500 flex-shrink-0" />
                         <div className="flex-grow">
                             <p className="font-medium text-gray-300">{event.event}</p>
                             <p className="text-gray-400">{event.details}</p>
                             <p className="text-gray-500">{new Date(event.timestamp).toLocaleString('es-ES')}</p>
                         </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};


const AssetCard: React.FC<{ asset: Asset; currency: UserConfig['currency'] }> = ({ asset, currency }) => {
    const config = statusConfig[asset.status];
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="bg-gray-700/50 p-4 rounded-lg transition-all">
            <div className="flex justify-between items-start cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div>
                    <h4 className="font-bold text-white">{asset.name}</h4>
                    <p className="text-sm text-gray-400">Valor Declarado: {formatCurrency(asset.declaredValue, currency)}</p>
                    <p className="text-xs text-gray-500">Ubicación Actual: {asset.location}</p>
                </div>
                <div className="text-right">
                    <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}>
                      {config.text}
                    </div>
                    <div className="mt-2 flex items-center justify-end text-gray-400">
                        <span className="text-xs mr-1">Historial</span>
                        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                </div>
            </div>
            {isExpanded && asset.history && <AssetHistoryView history={asset.history} />}
        </div>
    );
};

const LogisticsHistoryItem: React.FC<{ request: LogisticsRequest }> = ({ request }) => (
    <tr className="border-b border-gray-700 odd:bg-gray-800/50 hover:bg-gray-700/50 transition-colors">
        <td className="px-6 py-4 text-white font-medium">{request.assetName}</td>
        <td className="px-6 py-4 text-gray-300">{request.from} &rarr; {request.to}</td>
        <td className="px-6 py-4">
             <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${request.serviceLevel === ServiceLevel.Premium ? 'bg-amber-900/50 text-amber-300' : 'bg-gray-600 text-gray-200'}`}>
                {request.serviceLevel === ServiceLevel.Premium && <ShieldCheckIcon className="w-3 h-3 mr-1.5" />}
                {request.serviceLevel}
            </span>
        </td>
        <td className="px-6 py-4">
            <span className={`inline-flex items-center text-xs font-medium ${request.status === 'Entregado' ? 'text-green-400' : 'text-yellow-400'}`}>
                {request.status === 'Entregado' ? <CheckCircleIcon className="w-4 h-4 mr-1.5"/> : <ClockIcon className="w-4 h-4 mr-1.5"/>}
                {request.status}
            </span>
        </td>
    </tr>
);

const Vault: React.FC<VaultProps> = ({ userConfig, onUserConfigUpdate }) => {
    const { assets } = userConfig;
    const [activeFilter, setActiveFilter] = useState<AssetStatus | 'All'>('All');

    // Simulated logistics data for demonstration
    const logisticsHistory: LogisticsRequest[] = [
        { id: 'log-1', assetName: 'Juego de Aretes', from: 'PrestaMax Centro Cívico', to: 'Mi Tío Empeños', status: 'Entregado', serviceLevel: ServiceLevel.Premium, insuredValue: 4200, serviceFee: 75 },
        { id: 'log-2', assetName: 'Reloj de Oro 18k', from: 'Usuario', to: 'PrestaMax Centro Cívico', status: 'Solicitado', serviceLevel: ServiceLevel.Standard, insuredValue: 7500, serviceFee: 50 },
    ];

    const filterCounts = {
        'All': assets.length,
        [AssetStatus.WithUser]: assets.filter(asset => asset.status === AssetStatus.WithUser).length,
        [AssetStatus.InVault]: assets.filter(asset => asset.status === AssetStatus.InVault).length,
        [AssetStatus.InTransit]: assets.filter(asset => asset.status === AssetStatus.InTransit).length,
    };

    const filteredAssets = assets.filter(asset => {
        if (activeFilter === 'All') return true;
        return asset.status === activeFilter;
    });

    const filterOptions: { label: string; value: AssetStatus | 'All' }[] = [
        { label: 'Todos', value: 'All' },
        { label: 'Conmigo', value: AssetStatus.WithUser },
        { label: 'En Bóveda', value: AssetStatus.InVault },
        { label: 'En Tránsito', value: AssetStatus.InTransit },
    ];
    
    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center">
                    <VaultIcon className="w-8 h-8 mr-3 text-amber-400" />
                    Mi Bóveda de Activos
                </h2>
                <p className="text-gray-400 mt-1">
                    Gestiona tus activos físicos como "fichas de juego" digitales para tus estrategias de capitalización.
                </p>
            </div>

            {/* Asset List */}
            <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="asset-list">
                 <h3 className="text-xl font-semibold text-amber-300 mb-4">Mis Activos Registrados</h3>

                 <div className="flex flex-wrap gap-2 mb-4">
                    {filterOptions.map(({ label, value }) => (
                        <button
                            key={value}
                            onClick={() => setActiveFilter(value)}
                            className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${
                                activeFilter === value
                                ? 'bg-amber-500 text-gray-900'
                                : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                            }`}
                        >
                            {label} <span className={`ml-1.5 inline-block px-2 py-0.5 text-xs rounded-full ${
                                activeFilter === value ? 'bg-amber-700/80 text-white' : 'bg-gray-800 text-gray-400'
                            }`}>{filterCounts[value]}</span>
                        </button>
                    ))}
                 </div>

                 <div className="space-y-3">
                    {filteredAssets.length > 0 ? (
                        filteredAssets.map(asset => <AssetCard key={asset.id} asset={asset} currency={userConfig.currency} />)
                    ) : (
                        <p className="text-center text-gray-500 py-4">No hay activos que coincidan con este filtro.</p>
                    )}
                 </div>
                 <button className="mt-4 w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors text-sm font-semibold">
                    + Registrar Nuevo Activo Físico
                 </button>
            </div>
            
            {/* Logistics History */}
            <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="logistics-history">
                <h3 className="text-xl font-semibold text-amber-300 mb-4">Historial de Movimientos</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-300">
                        <thead className="text-xs text-amber-300 uppercase bg-gray-700/50 font-semibold">
                            <tr>
                                <th scope="col" className="px-6 py-4">Activo</th>
                                <th scope="col" className="px-6 py-4">Ruta</th>
                                <th scope="col" className="px-6 py-4">Servicio</th>
                                <th scope="col" className="px-6 py-4">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logisticsHistory.map(req => <LogisticsHistoryItem key={req.id} request={req} />)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Vault;