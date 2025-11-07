import React, { useState } from 'react';
import type { UserConfig, BankAccount } from '../types';
import { KycStatus } from '../types';
import { IdentificationIcon, CheckCircleIcon, ClockIcon, XCircleIcon, StarRating, BanknotesIcon } from './IconComponents';
import Alert from './Alert';

interface UserProfileProps {
  userConfig: UserConfig;
  onKycUpdate: (status: KycStatus) => void;
  onBankAccountUpdate: (account?: BankAccount) => void;
  completedCycles: any[]; // Added to pass to tax calculator
}

const KycStatusIndicator: React.FC<{ status: KycStatus }> = ({ status }) => {
  const config = {
    [KycStatus.NotVerified]: { text: 'No Verificado', icon: XCircleIcon, color: 'text-red-400' },
    [KycStatus.Pending]: { text: 'Pendiente de Revisión', icon: ClockIcon, color: 'text-yellow-400' },
    [KycStatus.Verified]: { text: 'Verificado', icon: CheckCircleIcon, color: 'text-green-400' },
  };
  const current = config[status];
  const Icon = current.icon;
  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 ${current.color}`}>
      <Icon className="w-5 h-5 mr-2" />
      {current.text}
    </div>
  );
};

const UserProfile: React.FC<UserProfileProps> = ({ userConfig, onKycUpdate, onBankAccountUpdate, completedCycles }) => {
  const { kycStatus, userRating, userReviewCount, bankAccount } = userConfig;

  const [newBankAccount, setNewBankAccount] = useState<Partial<BankAccount>>({});

  const handleKycSubmit = () => {
    // In a real app, this would trigger an API call with document data.
    // Here, we just simulate the process.
    onKycUpdate(KycStatus.Pending);
    setTimeout(() => {
      onKycUpdate(KycStatus.Verified);
    }, 3000); // Simulate review time
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBankAccount.bankName && newBankAccount.accountNumber && newBankAccount.cci) {
        onBankAccountUpdate(newBankAccount as BankAccount);
        setNewBankAccount({});
    }
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center">
          <IdentificationIcon className="w-8 h-8 mr-3 text-amber-400" />
          Mi Perfil
        </h2>
        <p className="text-gray-400 mt-1">Gestiona tu identidad, reputación y configuración de transacciones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: KYC and Reputation */}
        <div className="space-y-6">
            {/* KYC Section */}
            <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="kyc-section">
                <h3 className="text-lg font-semibold text-amber-300 mb-3">Verificación de Identidad (KYC)</h3>
                <div className="flex items-center justify-between">
                    <span className="text-gray-300">Estado Actual:</span>
                    <KycStatusIndicator status={kycStatus} />
                </div>
                {kycStatus === KycStatus.NotVerified && (
                    <div className="mt-4">
                        <p className="text-sm text-gray-400 mb-3">Verifica tu identidad para acceder a transacciones rápidas, programa de socios y mayor seguridad.</p>
                        <button 
                            onClick={handleKycSubmit}
                            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors text-sm font-semibold"
                        >
                            Iniciar Proceso de Verificación
                        </button>
                    </div>
                )}
                 {kycStatus === KycStatus.Pending && (
                    <Alert type="info" title="Verificación en Proceso" message="Hemos recibido tus documentos. Nuestro equipo los está revisando. Este proceso suele tardar menos de 24 horas." className="mt-4"/>
                )}
            </div>

            {/* Reputation Section */}
             <div className="bg-gray-700/50 p-5 rounded-lg">
                <h3 className="text-lg font-semibold text-amber-300 mb-3">Tu Reputación en la Plataforma</h3>
                <div className="flex items-center justify-between">
                    <span className="text-gray-300">Calificación como Usuario:</span>
                    <div className="flex items-center">
                        <StarRating rating={userRating} />
                        <span className="text-sm text-gray-400 ml-2">({userReviewCount} reseñas)</span>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-3">
                    Una buena reputación genera confianza con nuestros Socios Verificados y te abrirá las puertas a mejores oportunidades en el futuro.
                </p>
            </div>
        </div>
        
        {/* Right Column: Bank Account Management */}
        <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="bank-account-section">
            <h3 className="text-lg font-semibold text-amber-300 mb-3 flex items-center">
                <BanknotesIcon className="w-5 h-5 mr-2" />
                Gestión de Cuenta Bancaria
            </h3>
            {bankAccount ? (
                <div>
                    <p className="text-sm text-gray-400 mb-4">Esta es tu cuenta para recibir desembolsos y pagar rescates de forma segura desde la app.</p>
                    <div className="bg-gray-800 p-4 rounded-md space-y-2">
                        <p className="text-gray-300"><strong>Banco:</strong> {bankAccount.bankName}</p>
                        <p className="text-gray-300"><strong>N° de Cuenta:</strong> **** **** **** {bankAccount.accountNumber.slice(-4)}</p>
                    </div>
                    <button 
                        onClick={() => onBankAccountUpdate(undefined)}
                        className="w-full mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition-colors text-sm font-semibold"
                    >
                        Eliminar Cuenta
                    </button>
                </div>
            ) : (
                <form onSubmit={handleAccountSubmit} className="space-y-4">
                     <p className="text-sm text-gray-400">Añade tu cuenta para habilitar transacciones rápidas y seguras dentro de la plataforma.</p>
                     <div>
                        <label htmlFor="bankName" className="block text-sm font-medium text-gray-300">Nombre del Banco</label>
                        <input type="text" name="bankName" id="bankName" onChange={(e) => setNewBankAccount(p => ({...p, bankName: e.target.value}))} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm" required />
                     </div>
                     <div>
                        <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-300">Número de Cuenta</label>
                        <input type="text" name="accountNumber" id="accountNumber" onChange={(e) => setNewBankAccount(p => ({...p, accountNumber: e.target.value}))} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm" required />
                     </div>
                      <div>
                        <label htmlFor="cci" className="block text-sm font-medium text-gray-300">CCI (Código de Cuenta Interbancario)</label>
                        <input type="text" name="cci" id="cci" onChange={(e) => setNewBankAccount(p => ({...p, cci: e.target.value}))} className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm" required />
                     </div>
                     <button type="submit" className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition-colors text-sm font-semibold">
                        Guardar Cuenta de Forma Segura
                     </button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;