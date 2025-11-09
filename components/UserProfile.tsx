import React, { useState } from 'react';
import type { UserConfig, BankAccount, Cycle } from '../types';
import { KycStatus } from '../types';
import { IdentificationIcon, CheckCircleIcon, ClockIcon, XCircleIcon, StarRating, BanknotesIcon, NewspaperIcon, WandMagicSparklesIcon, EnvelopeIcon, QrCodeIcon, FingerPrintIcon, DevicePhoneMobileIcon, ShieldCheckIcon } from './IconComponents';
import Alert from './Alert';
import { GoogleGenAI } from "@google/genai";
import { formatCurrency } from './utils';

interface UserProfileProps {
  userConfig: UserConfig;
  onUserConfigUpdate: (update: Partial<UserConfig>) => void;
  completedCycles: Cycle[];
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

const SecurityFeatureToggle: React.FC<{
  icon: React.ElementType;
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  actionText: string;
}> = ({ icon: Icon, title, description, enabled, onToggle, actionText }) => {
  return (
    <div className="flex items-start space-x-4 p-4 bg-gray-800/50 rounded-lg">
      <Icon className={`h-6 w-6 flex-shrink-0 ${enabled ? 'text-green-400' : 'text-gray-500'}`} />
      <div className="flex-grow">
        <h4 className="font-semibold text-white">{title}</h4>
        <p className="text-sm text-gray-400">{description}</p>
        {enabled && (
           <button onClick={onToggle} className="mt-2 text-xs font-semibold text-red-400 hover:text-red-300">
             {actionText}
           </button>
        )}
      </div>
      <div className="flex items-center">
        <button
          type="button"
          onClick={onToggle}
          className={`${
            enabled ? 'bg-green-600' : 'bg-gray-600'
          } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-gray-800`}
          role="switch"
          aria-checked={enabled}
        >
          <span
            aria-hidden="true"
            className={`${
              enabled ? 'translate-x-5' : 'translate-x-0'
            } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
          />
        </button>
      </div>
    </div>
  );
};

const PublicProfileToggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void; }> = ({ label, enabled, onToggle }) => (
    <div className="flex items-center justify-between">
        <span className="text-sm text-gray-300">{label}</span>
        <button
          type="button"
          onClick={onToggle}
          className={`${ enabled ? 'bg-green-600' : 'bg-gray-600' } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out`}
        >
          <span className={`${ enabled ? 'translate-x-5' : 'translate-x-0' } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`} />
        </button>
    </div>
);


const UserProfile: React.FC<UserProfileProps> = ({ userConfig, onUserConfigUpdate, completedCycles }) => {
  const { kycStatus, userRating, userReviewCount, bankAccount, email, emailVerified, twoFactorEnabled, biometricEnabled, crossDeviceVerified, publicProfileSettings, currency } = userConfig;

  const [newBankAccount, setNewBankAccount] = useState<Partial<BankAccount>>({});
  const [accountSuccessMessage, setAccountSuccessMessage] = useState('');
  const [show2FAModal, setShow2FAModal] = useState(false);
  
  // State for AI Tax Assistant
  const [taxAdvice, setTaxAdvice] = useState('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [taxError, setTaxError] = useState('');

  const handleKycSubmit = () => {
    onUserConfigUpdate({ kycStatus: KycStatus.Pending });
    setTimeout(() => {
      onUserConfigUpdate({ kycStatus: KycStatus.Verified });
    }, 3000);
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBankAccount.bankName && newBankAccount.accountNumber && newBankAccount.cci) {
        onUserConfigUpdate({ bankAccount: newBankAccount as BankAccount });
        setNewBankAccount({});
        setAccountSuccessMessage('¡Cuenta bancaria guardada con éxito!');
        setTimeout(() => setAccountSuccessMessage(''), 4000);
    }
  };

  const handleSecurityToggle = (setting: keyof Pick<UserConfig, 'twoFactorEnabled' | 'biometricEnabled' | 'crossDeviceVerified'>) => {
    const currentValue = userConfig[setting];
    
    if (setting === 'twoFactorEnabled' && !currentValue) {
        setShow2FAModal(true);
    } else if (setting === 'biometricEnabled' && !currentValue) {
        alert("Simulación: Registrando la huella digital/rostro de tu dispositivo...");
        onUserConfigUpdate({ [setting]: true });
    } else if (setting === 'crossDeviceVerified' && !currentValue) {
        alert("Simulación: Se ha enviado una notificación a tu dispositivo de confianza para que apruebes este inicio de sesión.");
        onUserConfigUpdate({ [setting]: true });
    }
    else {
      onUserConfigUpdate({ [setting]: !currentValue });
    }
  };

  const handle2FASetupComplete = () => {
    onUserConfigUpdate({ twoFactorEnabled: true });
    setShow2FAModal(false);
  };

  const totalProfit = completedCycles.reduce((acc, cycle) => {
    const profit = (cycle.capitalFinalReal || 0) - cycle.capitalInicialCiclo;
    return acc + profit;
  }, 0);

  const handleTaxConsult = async () => {
    setIsLoadingAdvice(true);
    setTaxAdvice('');
    setTaxError('');
    
    if (totalProfit <= 0) {
        setTaxAdvice("No se han generado ganancias netas para analizar. El asesor fiscal IA se activa una vez que completes ciclos con ganancias.");
        setIsLoadingAdvice(false);
        return;
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Actúa como un asistente fiscal educativo en Perú. Un usuario de una plataforma de simulación de arbitraje de joyas ha obtenido una ganancia neta de ${formatCurrency(totalProfit, currency)}. 
        Explica de forma general y simple las posibles implicaciones del impuesto a la renta para una persona natural, sin domicilio fiscal de empresa. 
        Formato: 
        1. **Título breve y claro**.
        2. **Párrafo de introducción**: Explica qué es la ganancia de capital.
        3. **Puntos clave**: Usa viñetas para explicar la tasa aplicable y cuándo se declara.
        4. **Descargo de Responsabilidad**: Incluye un párrafo final claro y en negrita que indique que esto no es asesoramiento fiscal profesional y se debe consultar a un contador.
        El tono debe ser informativo y cauto. No des consejos específicos.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        setTaxAdvice(response.text);
    } catch (err) {
        console.error("Error generating tax advice:", err);
        setTaxError('No se pudo contactar al asistente. Por favor, intente más tarde.');
    } finally {
        setIsLoadingAdvice(false);
    }
  };

  const inputClasses = "mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500";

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
        
        {/* Left Column: KYC, Reputation, Bank */}
        <div className="space-y-6">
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
             <div className="bg-gray-700/50 p-5 rounded-lg">
                <h3 className="text-lg font-semibold text-amber-300 mb-3">Tu Reputación</h3>
                <div className="flex items-center justify-between">
                    <span className="text-gray-300">Calificación como Usuario:</span>
                    <div className="flex items-center">
                        <StarRating rating={userRating} />
                        <span className="text-sm text-gray-400 ml-2">({userReviewCount} reseñas)</span>
                    </div>
                </div>
            </div>
             <div className="bg-gray-700/50 p-5 rounded-lg" data-tour-id="bank-account-section">
                <h3 className="text-lg font-semibold text-amber-300 mb-3 flex items-center"><BanknotesIcon className="w-5 h-5 mr-2" />Cuenta Bancaria</h3>
                {accountSuccessMessage && (
                    <div className="mb-4 p-3 bg-green-900/50 border border-green-500/50 rounded-lg text-sm text-green-300 flex items-center">
                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                        {accountSuccessMessage}
                    </div>
                )}
                {bankAccount ? (
                    <div>
                        <div className="bg-gray-800 p-4 rounded-md space-y-2">
                            <p className="text-gray-300"><strong>Banco:</strong> {bankAccount.bankName}</p>
                            <p className="text-gray-300"><strong>N° Cuenta:</strong> **** {bankAccount.accountNumber.slice(-4)}</p>
                        </div>
                        <button onClick={() => onUserConfigUpdate({ bankAccount: undefined })} className="w-full mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold">Eliminar Cuenta</button>
                    </div>
                ) : (
                    <form onSubmit={handleAccountSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="bankName" className="block text-sm font-medium text-gray-300">Banco</label>
                            <input type="text" name="bankName" id="bankName" onChange={(e) => setNewBankAccount(p => ({...p, bankName: e.target.value}))} className={inputClasses} required />
                        </div>
                        <div>
                            <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-300">N° Cuenta</label>
                            <input type="text" name="accountNumber" id="accountNumber" onChange={(e) => setNewBankAccount(p => ({...p, accountNumber: e.target.value}))} className={inputClasses} required />
                        </div>
                        <div>
                            <label htmlFor="cci" className="block text-sm font-medium text-gray-300">CCI</label>
                            <input type="text" name="cci" id="cci" onChange={(e) => setNewBankAccount(p => ({...p, cci: e.target.value}))} className={inputClasses} required />
                        </div>
                        <button type="submit" className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md">Guardar Cuenta</button>
                    </form>
                )}
            </div>
        </div>
        
        {/* Right Column: Security & Public Profile */}
        <div className="space-y-6">
            <div className="bg-gray-700/50 p-5 rounded-lg">
                <h3 className="text-lg font-semibold text-amber-300 mb-3">Correo y Notificaciones</h3>
                <div className="flex items-start space-x-4">
                    <EnvelopeIcon className={`h-6 w-6 flex-shrink-0 ${emailVerified ? 'text-green-400' : 'text-yellow-400'}`} />
                    <div className="flex-grow">
                        <p className="text-sm text-gray-400">Tu correo <span className="font-medium text-gray-300">{email}</span>.</p>
                        {!emailVerified && (
                        <button onClick={() => onUserConfigUpdate({ emailVerified: true })} className="mt-2 text-sm font-semibold text-blue-400 hover:text-blue-300">
                            Enviar enlace de verificación
                        </button>
                        )}
                    </div>
                    <div className="flex-shrink-0 text-sm flex items-center">
                        {emailVerified ? <><CheckCircleIcon className="w-5 h-5 mr-1 text-green-400" /> Verificado</> : <><XCircleIcon className="w-5 h-5 mr-1 text-yellow-400" /> No verificado</>}
                    </div>
                </div>
            </div>

            <div className="bg-gray-700/50 p-5 rounded-lg space-y-4" data-tour-id="advanced-security">
                <h3 className="text-lg font-semibold text-amber-300 flex items-center"><ShieldCheckIcon className="w-5 h-5 mr-2" />Seguridad Avanzada</h3>
                <SecurityFeatureToggle
                    icon={QrCodeIcon}
                    title="Autenticación de Dos Factores (2FA)"
                    description="Requiere un código de tu app de autenticación para iniciar sesión."
                    enabled={twoFactorEnabled}
                    onToggle={() => handleSecurityToggle('twoFactorEnabled')}
                    actionText="Desactivar 2FA"
                />
                <SecurityFeatureToggle
                    icon={FingerPrintIcon}
                    title="Verificación Biométrica"
                    description="Usa la huella o rostro de tu dispositivo para un acceso rápido y seguro."
                    enabled={biometricEnabled}
                    onToggle={() => handleSecurityToggle('biometricEnabled')}
                    actionText="Desactivar Biometría"
                />
                <SecurityFeatureToggle
                    icon={DevicePhoneMobileIcon}
                    title="Verificación en Otro Dispositivo"
                    description="Aprueba nuevos inicios de sesión desde tu dispositivo de confianza."
                    enabled={crossDeviceVerified}
                    onToggle={() => handleSecurityToggle('crossDeviceVerified')}
                    actionText="Desactivar Verificación"
                />
            </div>
            
            <div className="bg-gray-700/50 p-5 rounded-lg space-y-4">
                <h3 className="text-lg font-semibold text-amber-300">Configuración de Perfil Público</h3>
                <p className="text-sm text-gray-400">Controla qué información pueden ver los socios sobre ti.</p>
                <PublicProfileToggle label="Mostrar mi calificación de usuario" enabled={publicProfileSettings.showRating} onToggle={() => onUserConfigUpdate({ publicProfileSettings: { ...publicProfileSettings, showRating: !publicProfileSettings.showRating }})} />
                <PublicProfileToggle label="Mostrar mi estado de verificación (KYC)" enabled={publicProfileSettings.showKycStatus} onToggle={() => onUserConfigUpdate({ publicProfileSettings: { ...publicProfileSettings, showKycStatus: !publicProfileSettings.showKycStatus }})} />
                <PublicProfileToggle label="Mostrar total de ciclos completados" enabled={publicProfileSettings.showCycleCount} onToggle={() => onUserConfigUpdate({ publicProfileSettings: { ...publicProfileSettings, showCycleCount: !publicProfileSettings.showCycleCount }})} />
            </div>
        </div>
      </div>
      
       {/* AI Tax Assistant Section */}
      <div className="bg-gray-900/50 p-5 rounded-lg">
        <h3 className="text-lg font-semibold text-amber-300 mb-3 flex items-center"><NewspaperIcon className="w-5 h-5 mr-2" />Asesor Fiscal IA (Educativo)</h3>
        <p className="text-sm text-gray-400 mb-4">Obtén información general sobre las posibles implicaciones fiscales de tus ganancias.</p>
        {!taxAdvice && !isLoadingAdvice && (
            <button onClick={handleTaxConsult} disabled={isLoadingAdvice} className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md text-sm font-semibold disabled:bg-gray-500">
                <WandMagicSparklesIcon className="w-4 h-4 mr-2" />
                {isLoadingAdvice ? 'Consultando...' : 'Analizar mis Ganancias'}
            </button>
        )}
        {isLoadingAdvice && <p className="text-sm text-gray-500 animate-pulse">El asistente IA está analizando tu situación...</p>}
        {taxError && <Alert type="warning" title="Error" message={taxError} />}
        {taxAdvice && (
          <div className="mt-4 bg-gray-800 p-4 rounded-md space-y-3">
              <div className="prose prose-sm prose-invert max-w-none text-gray-300" dangerouslySetInnerHTML={{ __html: taxAdvice.replace(/\n\n/g, '<br/><br/>').replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              <button onClick={() => { setTaxAdvice(''); setTaxError(''); }} className="text-xs text-gray-500 hover:text-gray-300 mt-2">Borrar análisis</button>
          </div>
        )}
      </div>

       {/* 2FA Setup Modal */}
       {show2FAModal && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4 text-center">
                    <h3 className="text-lg font-medium leading-6 text-white">Configurar 2FA</h3>
                    <div className="mt-4">
                        <p className="text-sm text-gray-400">1. Escanea este código QR con tu app de autenticación.</p>
                        <div className="my-4 p-4 bg-white inline-block rounded-lg"><QrCodeIcon className="w-32 h-32 text-black" /></div>
                        <p className="text-sm text-gray-400">2. Ingresa el código de 6 dígitos de la app.</p>
                         <input type="text" maxLength={6} placeholder="123456" className="mt-2 w-48 text-center text-2xl tracking-widest bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200" />
                    </div>
                    <div className="mt-6 sm:flex sm:flex-row-reverse">
                        <button type="button" onClick={handle2FASetupComplete} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm">Verificar y Activar</button>
                        <button type="button" onClick={() => setShow2FAModal(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-500 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-white hover:bg-gray-600 sm:mt-0 sm:w-auto sm:text-sm">Cancelar</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default UserProfile;