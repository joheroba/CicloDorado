import React, { useState } from 'react';
import type { Cycle, CycleDetail, UserConfig, Documentation, Asset } from '../types';
import { DocumentType, AssetStatus } from '../types';
import { CalendarIcon, CheckCircleIcon, DocumentArrowUpIcon, FlagIcon, ListBulletIcon, PlayCircleIcon, ScaleIcon, SparklesIcon, BanknotesIcon, VaultIcon } from './IconComponents';
import Alert from './Alert';

interface CycleManagerProps {
  cycle: Cycle;
  userConfig: UserConfig;
  onCompleteCycle: (updatedCycle: Cycle) => void;
  onAssetUpdate: (assets: Asset[]) => void;
}

const ChecklistItem: React.FC<{ children: React.ReactNode; isChecked?: boolean; onToggle?: () => void; }> = ({ children, isChecked, onToggle }) => (
    <li className="flex items-center space-x-3">
        <input type="checkbox" className="h-4 w-4 rounded border-gray-500 text-amber-500 focus:ring-amber-500 bg-gray-700 cursor-pointer" checked={isChecked} onChange={onToggle} />
        <span className={`text-gray-300 ${isChecked ? 'line-through text-gray-500' : ''}`}>{children}</span>
    </li>
);

const CycleManager: React.FC<CycleManagerProps> = ({ cycle, userConfig, onCompleteCycle, onAssetUpdate }) => {
  const { dlpDia, bankAccount, assets } = userConfig;
  const [details, setDetails] = useState<Partial<CycleDetail>>(cycle.details);
  const [documentation, setDocumentation] = useState<Documentation[]>(cycle.documentation);
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets.length > 0 ? assets[0].id : '');
  const [rescueSuccessMessage, setRescueSuccessMessage] = useState('');
  
  const selectedAsset = assets.find(a => a.id === selectedAssetId);

  const getCriticalDates = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    let paymentDate = new Date(currentYear, currentMonth, dlpDia);
    if (today.getDate() > dlpDia) {
      paymentDate.setMonth(currentMonth + 1);
    }
    const rescueDate = new Date(paymentDate);
    rescueDate.setDate(paymentDate.getDate() - 5);
    
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

    return {
      rescue: rescueDate.toLocaleDateString('es-ES', options),
      payment: paymentDate.toLocaleDateString('es-ES', options),
    };
  };
  const criticalDates = dlpDia > 0 ? getCriticalDates() : null;
  
  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setDetails(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  }

  const handleDocumentationChange = (type: DocumentType, url: string) => {
    setDocumentation(prev =>
      prev.map(doc => (doc.tipo === type ? { ...doc, urlArchivo: url } : doc))
    );
  };

  const handleRescuePayment = () => {
    if (!selectedAssetId || selectedAssetId === 'new' || !selectedAsset) {
        return;
    }

    const updatedAssets = assets.map(asset =>
        asset.id === selectedAssetId
            ? { ...asset, status: AssetStatus.InVault, location: 'Bóveda Principal' }
            : asset
    );

    onAssetUpdate(updatedAssets);

    setRescueSuccessMessage(`¡Rescate exitoso! El activo "${selectedAsset.name}" está ahora en tu bóveda.`);
    setTimeout(() => setRescueSuccessMessage(''), 4000);
  };

  const handleSubmit = () => {
     if (!details.empenoTasacionReal || !details.gramosComprados || details.costoInteresesReal === undefined) {
      alert("Por favor, complete todos los detalles financieros reales del ciclo.");
      return;
    }

    const capitalObtenido = details.gramosComprados * details.empenoTasacionReal;
    const costoTotal = cycle.capitalInicialCiclo + details.costoInteresesReal + details.costoMembresiaProv;
    const capitalFinalReal = capitalObtenido - costoTotal + cycle.capitalInicialCiclo;

    const updatedCycle: Cycle = {
      ...cycle,
      capitalFinalReal,
      details: {
        ...cycle.details,
        ...details,
        fechaPagoTarjeta: new Date(),
      },
      documentation,
    };
    onCompleteCycle(updatedCycle);
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center">
            <PlayCircleIcon className="w-8 h-8 mr-3 text-blue-400"/>
            Ciclo Actual: <span className="text-blue-400 ml-2">#{cycle.numCiclo}</span>
        </h2>
        <p className="text-gray-400 mt-1">Capital Inicial para este ciclo: {cycle.capitalInicialCiclo.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</p>
      </div>

      {/* Critical Dates */}
      {criticalDates && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-tour-id="critical-dates">
            <div className="bg-amber-900/40 p-4 rounded-lg border border-amber-500/50">
                <h3 className="font-semibold text-amber-300 flex items-center"><CalendarIcon className="w-5 h-5 mr-2"/>Día de Rescate Crítico</h3>
                <p className="text-lg text-white font-bold">{criticalDates.rescue}</p>
                <p className="text-xs text-amber-300">(DLP - 5 días)</p>
            </div>
             <div className="bg-red-900/40 p-4 rounded-lg border border-red-500/50">
                <h3 className="font-semibold text-red-300 flex items-center"><FlagIcon className="w-5 h-5 mr-2"/>Día Límite de Pago</h3>
                <p className="text-lg text-white font-bold">{criticalDates.payment}</p>
                <p className="text-xs text-red-300">(Fecha final para evitar intereses)</p>
            </div>
        </div>
      )}
      
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Operations */}
        <div className="space-y-6">
            <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="asset-management">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><VaultIcon className="w-5 h-5 mr-2"/>Gestión de Activo</h4>
                <label htmlFor="asset-select" className="block text-sm font-medium text-gray-300 mb-2">Selecciona el activo para este ciclo:</label>
                <select 
                  id="asset-select" 
                  className="w-full bg-gray-800 border-gray-600 rounded-md shadow-sm"
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                >
                  {assets.map(asset => (
                    <option key={asset.id} value={asset.id}>{asset.name} ({asset.status})</option>
                  ))}
                  <option value="new">-- Registrar un Nuevo Activo Físico --</option>
                </select>
                {selectedAsset && (
                  <div className="mt-4 text-sm text-gray-400 bg-gray-900/50 p-3 rounded-md">
                    <p><strong>Estado:</strong> {selectedAsset.status}</p>
                    <p><strong>Ubicación:</strong> {selectedAsset.location}</p>
                    <p><strong>Valor Declarado:</strong> {selectedAsset.declaredValue.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</p>
                  </div>
                )}
            </div>

            {/* Checklist */}
            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><ListBulletIcon className="w-5 h-5 mr-2"/>Checklist Operativo</h4>
                <ul className="space-y-3">
                    <ChecklistItem><strong>Investigación:</strong> Confirmar precio del oro y condiciones.</ChecklistItem>
                    {selectedAsset?.status === AssetStatus.WithUser && <ChecklistItem><strong>Depósito Físico:</strong> Llevar activo al Socio para custodia y verificación.</ChecklistItem>}
                    <ChecklistItem><strong>Empeño:</strong> Realizar el empeño (físico o digital).</ChecklistItem>
                    <ChecklistItem><strong>Rescate:</strong> Pagar el préstamo y recuperar las joyas (a bóveda o a domicilio).</ChecklistItem>
                </ul>
            </div>

             {/* Transaction Options */}
            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><BanknotesIcon className="w-5 h-5 mr-2"/>Opciones de Transacción</h4>
                 <div className="space-y-4">
                    <div>
                        <h5 className="text-sm font-medium text-gray-300">Recibir dinero del empeño:</h5>
                        <div className="mt-2 space-y-2 text-sm">
                            <label className="flex items-center"><input type="radio" name="disbursement" className="h-4 w-4 text-amber-600 border-gray-500" defaultChecked/> <span className="ml-2 text-gray-300">En físico en la casa de empeño</span></label>
                            <label className={`flex items-center ${!bankAccount ? 'opacity-50' : ''}`}>
                                <input type="radio" name="disbursement" className="h-4 w-4 text-amber-600 border-gray-500" disabled={!bankAccount}/> 
                                <span className="ml-2 text-gray-300">Transferencia a mi cuenta registrada</span>
                            </label>
                        </div>
                    </div>
                    <div>
                         <button 
                            onClick={handleRescuePayment}
                            className="w-full py-2 px-4 rounded-md text-sm font-medium text-gray-900 bg-green-500 hover:bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors" 
                            disabled={!bankAccount || !selectedAsset || selectedAsset.status === AssetStatus.InVault}
                          >
                            Pagar Rescate desde la App
                        </button>
                        {rescueSuccessMessage && (
                           <p className="mt-2 text-sm text-center text-green-400">{rescueSuccessMessage}</p>
                        )}
                    </div>
                 </div>
            </div>
        </div>

        {/* Right Column: Financial Details & Documentation */}
        <div className="space-y-6" data-tour-id="financial-details">
            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><ScaleIcon className="w-5 h-5 mr-2"/>Detalles Financieros Reales</h4>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="gramos_comprados" className="block text-sm font-medium text-gray-300">Gramos Comprados</label>
                        <input type="number" name="gramosComprados" id="gramos_comprados" value={details.gramosComprados || ''} onChange={handleDetailChange} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="empeno_tasacion_real" className="block text-sm font-medium text-gray-300">Tasación Real por Gramo (S/.)</label>
                        <input type="number" name="empenoTasacionReal" id="empeno_tasacion_real" value={details.empenoTasacionReal || ''} onChange={handleDetailChange} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="costo_intereses_real" className="block text-sm font-medium text-gray-300">Costo Intereses Real (S/.)</label>
                        <input type="number" name="costoInteresesReal" id="costo_intereses_real" value={details.costoInteresesReal || ''} onChange={handleDetailChange} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md"/>
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><DocumentArrowUpIcon className="w-5 h-5 mr-2"/>Documentación y Legalidad (LA/FT)</h4>
                <p className="text-sm text-gray-400 mb-4">Adjunte los enlaces a sus documentos para mantener un registro completo y mitigar riesgos.</p>
                <div className="space-y-4">
                    {documentation.map(doc => (
                        <div key={doc.tipo}>
                            <label htmlFor={`doc-${doc.tipo}`} className="block text-sm font-medium text-gray-300">{doc.tipo}</label>
                            <input
                                type="url"
                                id={`doc-${doc.tipo}`}
                                value={doc.urlArchivo || ''}
                                onChange={(e) => handleDocumentationChange(doc.tipo, e.target.value)}
                                placeholder="Pegue el enlace al archivo (Google Drive, Dropbox, etc.)"
                                className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-8 pt-6 border-t border-gray-700" data-tour-id="complete-cycle-button">
        <button
          onClick={handleSubmit}
          className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-800 transition-colors"
        >
          <SparklesIcon className="w-6 h-6 mr-2"/>
          Completar Ciclo y Recalcular Proyección
        </button>
      </div>
    </div>
  );
};

export default CycleManager;