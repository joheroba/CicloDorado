import React, { useState } from 'react';
import type { Cycle, CycleDetail, UserConfig, Documentation, Asset } from '../types';
import { DocumentType, AssetStatus } from '../types';
import { CalendarIcon, CheckCircleIcon, DocumentArrowUpIcon, FlagIcon, ListBulletIcon, PlayCircleIcon, ScaleIcon, SparklesIcon, BanknotesIcon, VaultIcon } from './IconComponents';
import Alert from './Alert';
import { formatCurrency } from './utils';

interface CycleManagerProps {
  cycle: Cycle;
  userConfig: UserConfig;
  onCompleteCycle: (updatedCycle: Cycle) => void;
  onUserConfigUpdate: (update: Partial<UserConfig>) => void;
}

const CycleManager: React.FC<CycleManagerProps> = ({ cycle, userConfig, onCompleteCycle, onUserConfigUpdate }) => {
  const { dlpDia, bankAccount, assets, currency } = userConfig;
  const [details, setDetails] = useState<Partial<CycleDetail>>(cycle.details);
  const [documentation, setDocumentation] = useState<Documentation[]>(cycle.documentation);
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets.length > 0 ? assets[0].id : '');
  const [rescueSuccessMessage, setRescueSuccessMessage] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  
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

  const validateDetails = () => {
    const errors: { [key: string]: string } = {};
    if (!details.gramosComprados || details.gramosComprados <= 0) {
      errors.gramosComprados = 'Debe ser un número positivo.';
    }
    if (!details.empenoTasacionReal || details.empenoTasacionReal <= 0) {
      errors.empenoTasacionReal = 'Debe ser un número positivo.';
    }
    if (details.costoInteresesReal === undefined || details.costoInteresesReal < 0) {
      errors.costoInteresesReal = 'Debe ser un número positivo o cero.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setDetails(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
      if (formErrors[name]) {
        validateDetails(); // Re-validate on change to clear error
      }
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
            ? { 
                ...asset, 
                status: AssetStatus.InVault, 
                location: 'Bóveda Principal',
                history: [
                  ...(asset.history || []),
                  { timestamp: new Date().toISOString(), event: 'Rescate Pagado', details: 'Activo movido a Bóveda Principal desde la app.'}
                ]
              }
            : asset
    );

    onUserConfigUpdate({ assets: updatedAssets });

    setRescueSuccessMessage(`¡Rescate exitoso! El activo "${selectedAsset.name}" está ahora en tu bóveda.`);
    setTimeout(() => setRescueSuccessMessage(''), 4000);
  };

  const handleSubmit = () => {
    if (!validateDetails()) {
      return;
    }

    const capitalObtenido = details.gramosComprados! * details.empenoTasacionReal!;
    const costoTotal = cycle.capitalInicialCiclo + details.costoInteresesReal! + details.costoMembresiaProv;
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
  
  const inputClasses = "mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500";
  const errorInputClasses = "border-red-500 focus:border-red-500 focus:ring-red-500";

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
      {/* Header */}
      <div className="border-b border-gray-700 pb-4">
        <h2 className="text-3xl font-bold text-white flex items-center">
            <PlayCircleIcon className="w-8 h-8 mr-3 text-blue-400"/>
            Ciclo Actual: <span className="text-blue-400 ml-2">#{cycle.numCiclo}</span>
        </h2>
        <p className="text-gray-400 mt-1">Capital Inicial para este ciclo: {formatCurrency(cycle.capitalInicialCiclo, currency)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left Column: Checklist & Dates */}
        <div className="lg:col-span-2 space-y-6">
          {criticalDates && (
            <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="critical-dates">
              <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><CalendarIcon className="w-5 h-5 mr-2"/>Fechas Críticas</h4>
              <div className="space-y-3">
                  <div className="bg-amber-900/40 p-3 rounded-md border border-amber-500/50">
                      <h5 className="font-semibold text-amber-300 text-sm">Día de Rescate Crítico</h5>
                      <p className="text-md text-white font-bold">{criticalDates.rescue}</p>
                  </div>
                  <div className="bg-red-900/40 p-3 rounded-md border border-red-500/50">
                      <h5 className="font-semibold text-red-300 text-sm">Día Límite de Pago</h5>
                      <p className="text-md text-white font-bold">{criticalDates.payment}</p>
                  </div>
              </div>
            </div>
          )}

          <div className="bg-gray-700/50 p-5 rounded-lg">
              <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><ListBulletIcon className="w-5 h-5 mr-2"/>Checklist Operativo</h4>
              <ul className="space-y-3 text-sm">
                  <li className="flex items-center space-x-3"><CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" /> <span className="text-gray-300"><strong>Investigación:</strong> Confirmar precio del oro y condiciones.</span></li>
                  <li className="flex items-center space-x-3"><CheckCircleIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> <span className="text-gray-400"><strong>Depósito Físico:</strong> Llevar activo al Socio.</span></li>
                  <li className="flex items-center space-x-3"><CheckCircleIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> <span className="text-gray-400"><strong>Empeño:</strong> Realizar el empeño (físico o digital).</span></li>
                  <li className="flex items-center space-x-3"><CheckCircleIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> <span className="text-gray-400"><strong>Rescate:</strong> Pagar el préstamo y recuperar las joyas.</span></li>
              </ul>
          </div>
        </div>

        {/* Right Column: Main Operations */}
        <div className="lg:col-span-3 space-y-6">
            <div className="bg-gray-700/50 p-5 rounded-lg space-y-4" data-tour-id="asset-management">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center"><VaultIcon className="w-5 h-5 mr-2"/>Gestión de Activo</h4>
                <div>
                    <label htmlFor="asset-select" className="block text-sm font-medium text-gray-300 mb-1">Activo para este ciclo:</label>
                    <select id="asset-select" className={inputClasses} value={selectedAssetId} onChange={(e) => setSelectedAssetId(e.target.value)}>
                      {assets.map(asset => <option key={asset.id} value={asset.id}>{asset.name} ({asset.status})</option>)}
                      <option value="new" disabled>-- Registrar un Nuevo Activo Físico --</option>
                    </select>
                </div>
                <div className="space-y-3">
                    <h5 className="text-sm font-medium text-gray-300">Opciones de Transacción:</h5>
                    <button onClick={handleRescuePayment} className="w-full py-2 px-4 rounded-md text-sm font-medium text-gray-900 bg-green-500 hover:bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors" disabled={!bankAccount || !selectedAsset || selectedAsset.status === AssetStatus.InVault}>
                        Pagar Rescate desde la App
                    </button>
                    {rescueSuccessMessage && <p className="mt-2 text-sm text-center text-green-400">{rescueSuccessMessage}</p>}
                </div>
            </div>

            <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="financial-details">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><ScaleIcon className="w-5 h-5 mr-2"/>Detalles Financieros Reales</h4>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="gramos_comprados" className="block text-sm font-medium text-gray-300">Gramos Comprados</label>
                        <input type="number" name="gramosComprados" id="gramos_comprados" value={details.gramosComprados || ''} onChange={handleDetailChange} onBlur={validateDetails} className={`${inputClasses} ${formErrors.gramosComprados ? errorInputClasses : ''}`}/>
                        {formErrors.gramosComprados && <p className="text-red-400 text-xs mt-1">{formErrors.gramosComprados}</p>}
                    </div>
                    <div>
                        <label htmlFor="empeno_tasacion_real" className="block text-sm font-medium text-gray-300">Tasación Real por Gramo ({currency})</label>
                        <input type="number" name="empenoTasacionReal" id="empeno_tasacion_real" value={details.empenoTasacionReal || ''} onChange={handleDetailChange} onBlur={validateDetails} className={`${inputClasses} ${formErrors.empenoTasacionReal ? errorInputClasses : ''}`}/>
                        {formErrors.empenoTasacionReal && <p className="text-red-400 text-xs mt-1">{formErrors.empenoTasacionReal}</p>}
                    </div>
                    <div>
                        <label htmlFor="costo_intereses_real" className="block text-sm font-medium text-gray-300">Costo Intereses Real ({currency})</label>
                        <input type="number" name="costoInteresesReal" id="costo_intereses_real" value={details.costoInteresesReal ?? ''} onChange={handleDetailChange} onBlur={validateDetails} className={`${inputClasses} ${formErrors.costoInteresesReal ? errorInputClasses : ''}`}/>
                        {formErrors.costoInteresesReal && <p className="text-red-400 text-xs mt-1">{formErrors.costoInteresesReal}</p>}
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-4"><DocumentArrowUpIcon className="w-5 h-5 mr-2"/>Documentación y Legalidad (LA/FT)</h4>
                <div className="space-y-4">
                    {documentation.map(doc => (
                        <div key={doc.tipo}>
                            <label htmlFor={`doc-${doc.tipo}`} className="block text-sm font-medium text-gray-300">{doc.tipo}</label>
                            <input type="url" id={`doc-${doc.tipo}`} value={doc.urlArchivo || ''} onChange={(e) => handleDocumentationChange(doc.tipo, e.target.value)} placeholder="Pegue el enlace al archivo..." className={inputClasses} />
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
          className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-800 transition-colors"
          disabled={Object.keys(formErrors).length > 0}
        >
          <SparklesIcon className="w-6 h-6 mr-2"/>
          Completar Ciclo y Recalcular Proyección
        </button>
      </div>
    </div>
  );
};

export default CycleManager;