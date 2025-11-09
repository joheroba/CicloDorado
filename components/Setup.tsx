import React, { useState } from 'react';
import type { UserConfig } from '../types';
import { WarningIcon, InfoIcon } from './IconComponents';
import Alert from './Alert';

type SetupProps = {
  onSetupComplete: (config: Omit<UserConfig, 'kycStatus' | 'userRating' | 'userReviewCount' | 'assets' | 'email' | 'emailVerified' | 'twoFactorEnabled' | 'biometricEnabled' | 'crossDeviceVerified' | 'currency' | 'country' | 'wallets' | 'publicProfileSettings'>) => void;
  userPath: 'credit' | 'own';
}

const Setup: React.FC<SetupProps> = ({ onSetupComplete, userPath }) => {
  const [config, setConfig] = useState<Partial<UserConfig>>({
    metaCapital: 100000,
    dlpDia: userPath === 'credit' ? 25 : 0,
    capitalInicialBase: 3000,
    tasaCrecimientoEst: 0.2589,
    limiteCredito: 10000,
  });
  const [bufferConfirmed, setBufferConfirmed] = useState(false);
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: parseFloat(value) || value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.metaCapital || config.dlpDia === undefined || !config.capitalInicialBase || !config.tasaCrecimientoEst) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    if (userPath === 'credit' && (!config.limiteCredito || config.limiteCredito <= 0)) {
        setError('El Límite de Crédito es obligatorio y debe ser un número positivo.');
        return;
    }
    if (userPath === 'credit' && (config.dlpDia < 1 || config.dlpDia > 31)) {
      setError('El Día Límite de Pago debe estar entre 1 y 31.');
      return;
    }
    if (!bufferConfirmed) {
      setError('Debe confirmar que posee un Buffer de Capital de emergencia.');
      return;
    }
    setError('');
    
    const finalConfig = {
        metaCapital: config.metaCapital,
        dlpDia: userPath === 'credit' ? config.dlpDia : 0,
        capitalInicialBase: config.capitalInicialBase,
        tasaCrecimientoEst: config.tasaCrecimientoEst,
        limiteCredito: userPath === 'credit' ? config.limiteCredito : undefined,
    };

    onSetupComplete(finalConfig as Omit<UserConfig, 'kycStatus' | 'userRating' | 'userReviewCount' | 'assets' | 'email' | 'emailVerified' | 'twoFactorEnabled' | 'biometricEnabled' | 'crossDeviceVerified' | 'currency' | 'country' | 'wallets' | 'publicProfileSettings'>);
  };

  const inputClasses = "mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500";

  return (
    <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-xl shadow-2xl" data-tour-id="setup-form">
      <h2 className="text-3xl font-bold text-amber-400 mb-2">Configuración Inicial</h2>
      <p className="text-gray-400 mb-8">Ingrese sus datos para iniciar la proyección del Ciclo Dorado.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-gray-700 p-4 rounded-lg">
            <label htmlFor="metaCapital" className="block text-sm font-medium text-amber-300">Meta de Capital (Ej: 1,000,000)</label>
            <input
              type="number"
              name="metaCapital"
              id="metaCapital"
              value={config.metaCapital || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="1000000"
              required
            />
          </div>

          <div className="bg-gray-700 p-4 rounded-lg">
            <label htmlFor="capitalInicialBase" className="block text-sm font-medium text-amber-300">
                {userPath === 'credit' ? 'Capital a Usar / Disposición de Efectivo' : 'Capital Inicial Propio'}
            </label>
            <input
              type="number"
              name="capitalInicialBase"
              id="capitalInicialBase"
              value={config.capitalInicialBase || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="3000"
              required
            />
          </div>

          {userPath === 'credit' && (
            <>
              <div className="bg-gray-700 p-4 rounded-lg">
                <label htmlFor="limiteCredito" className="block text-sm font-medium text-amber-300">Límite de Crédito Total (S/.)</label>
                <input
                    type="number"
                    name="limiteCredito"
                    id="limiteCredito"
                    min="1"
                    value={config.limiteCredito || ''}
                    onChange={handleChange}
                    className={inputClasses}
                    placeholder="10000"
                    required
                />
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <label htmlFor="dlpDia" className="block text-sm font-medium text-red-400">Día Límite de Pago de Tarjeta (1-31)</label>
                <input
                  type="number"
                  name="dlpDia"
                  id="dlpDia"
                  min="1"
                  max="31"
                  value={config.dlpDia || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-gray-200 placeholder-gray-500"
                  placeholder="25"
                  required
                />
              </div>
            </>
          )}

          <div className={`bg-gray-700 p-4 rounded-lg ${userPath === 'credit' ? '' : 'md:col-start-2'}`}>
            <label htmlFor="tasaCrecimientoEst" className="block text-sm font-medium text-amber-300">Tasa de Crecimiento Estimada</label>
            <input
              type="number"
              name="tasaCrecimientoEst"
              id="tasaCrecimientoEst"
              step="0.0001"
              value={config.tasaCrecimientoEst || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="0.2589"
              required
            />
          </div>
        </div>

        <div className="mt-6 space-y-4">
            <Alert
                type="warning"
                title="Descargo de Responsabilidad Financiera y Legal"
                message="Esta herramienta es una simulación y no constituye asesoramiento financiero. El arbitraje de joyas conlleva riesgos significativos, incluyendo la pérdida de capital y posibles implicaciones legales (LA/FT). Usted es el único responsable de sus decisiones y de cumplir con la ley."
            />
             <Alert
                type="info"
                title="Requisito Crítico: Buffer de Capital"
                message="Antes de comenzar, es indispensable que cuente con un fondo de emergencia (Buffer de Capital) equivalente a al menos un ciclo de capital. Este fondo no debe ser parte de su capital de trabajo y está destinado a cubrir imprevistos sin fallar en el ciclo."
            />
        </div>

        <div className="flex items-start bg-gray-700 p-4 rounded-lg mt-6">
          <div className="flex items-center h-5">
            <input
              id="bufferConfirmed"
              name="bufferConfirmed"
              type="checkbox"
              checked={bufferConfirmed}
              onChange={(e) => setBufferConfirmed(e.target.checked)}
              className="focus:ring-amber-500 h-4 w-4 text-amber-600 border-gray-400 rounded bg-gray-700"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="bufferConfirmed" className="font-medium text-gray-200">
              Confirmo que poseo un Buffer de Capital de emergencia.
            </label>
            <p className="text-gray-400">Entiendo que este es un requisito para mitigar el riesgo de fallar en el ciclo.</p>
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        <div className="pt-6">
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-amber-400 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 focus:ring-offset-gray-800 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            disabled={!bufferConfirmed}
          >
            Calcular Ciclos y Proyectar Capital
          </button>
        </div>
      </form>
    </div>
  );
};

export default Setup;