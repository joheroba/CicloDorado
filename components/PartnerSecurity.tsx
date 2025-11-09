import React, { useState } from 'react';
import type { PartnerProfile } from '../types';
import {
  EnvelopeIcon,
  QrCodeIcon,
  FingerPrintIcon,
  DevicePhoneMobileIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  XCircleIcon,
} from './IconComponents';

interface PartnerSecurityProps {
  partnerProfile: PartnerProfile;
  onProfileUpdate: (settings: Partial<PartnerProfile>) => void;
}

const SecurityFeatureToggle: React.FC<{
  icon: React.ElementType;
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  actionText: string;
  onActionClick: () => void;
}> = ({ icon: Icon, title, description, enabled, onToggle, actionText, onActionClick }) => {
  return (
    <div className="flex items-start space-x-4 p-4 bg-gray-800/50 rounded-lg">
      <Icon className={`h-6 w-6 flex-shrink-0 ${enabled ? 'text-green-400' : 'text-gray-500'}`} />
      <div className="flex-grow">
        <h4 className="font-semibold text-white">{title}</h4>
        <p className="text-sm text-gray-400">{description}</p>
        {enabled && (
           <button onClick={onActionClick} className="mt-2 text-xs font-semibold text-red-400 hover:text-red-300">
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
          } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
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


const PartnerSecurity: React.FC<PartnerSecurityProps> = ({ partnerProfile, onProfileUpdate }) => {
  const { contactEmail, emailVerified, twoFactorEnabled, biometricEnabled, crossDeviceVerified } = partnerProfile;
  const [show2FAModal, setShow2FAModal] = useState(false);

  const handleToggle = (setting: keyof Pick<PartnerProfile, 'twoFactorEnabled' | 'biometricEnabled' | 'crossDeviceVerified'>) => {
    const currentValue = partnerProfile[setting];
    
    if (setting === 'twoFactorEnabled' && !currentValue) {
        setShow2FAModal(true); // Open modal to setup 2FA
    } else if (setting === 'biometricEnabled' && !currentValue) {
        alert("Simulación: Registrando la huella digital/rostro de tu dispositivo...");
        onProfileUpdate({ [setting]: true });
    } else if (setting === 'crossDeviceVerified' && !currentValue) {
        alert("Simulación: Se ha enviado una notificación a tu dispositivo de confianza para que apruebes este inicio de sesión.");
        onProfileUpdate({ [setting]: true });
    }
    else {
      onProfileUpdate({ [setting]: !currentValue });
    }
  };

  const handle2FASetupComplete = () => {
    onProfileUpdate({ twoFactorEnabled: true });
    setShow2FAModal(false);
  }

  return (
    <div className="space-y-6">
      {/* Email Verification */}
      <div className="flex items-start space-x-4 p-4 bg-gray-800/50 rounded-lg">
        <EnvelopeIcon className={`h-6 w-6 flex-shrink-0 ${emailVerified ? 'text-green-400' : 'text-yellow-400'}`} />
        <div className="flex-grow">
          <h4 className="font-semibold text-white">Verificación de Correo Electrónico</h4>
          <p className="text-sm text-gray-400">
            Asegura tu cuenta y recibe notificaciones importantes en <span className="font-medium text-gray-300">{contactEmail}</span>.
          </p>
          {!emailVerified && (
            <button
              onClick={() => {
                alert("Simulación: Se ha enviado un enlace de verificación a tu correo.");
                setTimeout(() => onProfileUpdate({ emailVerified: true }), 2000);
              }}
              className="mt-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              Enviar enlace de verificación
            </button>
          )}
        </div>
        <div className="flex-shrink-0">
          {emailVerified ? (
            <div className="flex items-center text-green-400 text-sm">
              <CheckCircleIcon className="w-5 h-5 mr-1" /> Verificado
            </div>
          ) : (
            <div className="flex items-center text-yellow-400 text-sm">
              <XCircleIcon className="w-5 h-5 mr-1" /> No verificado
            </div>
          )}
        </div>
      </div>
      
      {/* Advanced Security Toggles */}
      <div className="space-y-4">
        <SecurityFeatureToggle
            icon={QrCodeIcon}
            title="Autenticación de Dos Factores (2FA)"
            description="Añade una capa extra de seguridad requiriendo un código de tu app de autenticación."
            enabled={twoFactorEnabled}
            onToggle={() => handleToggle('twoFactorEnabled')}
            actionText="Desactivar 2FA"
            onActionClick={() => onProfileUpdate({ twoFactorEnabled: false })}
        />
        <SecurityFeatureToggle
            icon={FingerPrintIcon}
            title="Verificación Biométrica"
            description="Usa la huella digital o el reconocimiento facial de tu dispositivo para un acceso rápido y seguro."
            enabled={biometricEnabled}
            onToggle={() => handleToggle('biometricEnabled')}
            actionText="Desactivar Biometría"
            onActionClick={() => onProfileUpdate({ biometricEnabled: false })}
        />
        <SecurityFeatureToggle
            icon={DevicePhoneMobileIcon}
            title="Verificación en Otro Dispositivo"
            description="Recibe una notificación en tu dispositivo de confianza para aprobar nuevos inicios de sesión."
            enabled={crossDeviceVerified}
            onToggle={() => handleToggle('crossDeviceVerified')}
            actionText="Desactivar Verificación"
            onActionClick={() => onProfileUpdate({ crossDeviceVerified: false })}
        />
      </div>

       {/* 2FA Setup Modal */}
       {show2FAModal && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4 text-center">
                    <h3 className="text-lg font-medium leading-6 text-white">Configurar 2FA</h3>
                    <div className="mt-4">
                        <p className="text-sm text-gray-400">1. Escanea este código QR con tu app de autenticación (Google Authenticator, Authy, etc).</p>
                        <div className="my-4 p-4 bg-white inline-block rounded-lg">
                           <QrCodeIcon className="w-32 h-32 text-black" />
                        </div>
                        <p className="text-sm text-gray-400">2. Ingresa el código de 6 dígitos que aparece en la app para confirmar.</p>
                         <input
                            type="text"
                            maxLength={6}
                            placeholder="123456"
                            className="mt-2 w-48 text-center text-2xl tracking-widest bg-gray-700 border-gray-600 rounded-md shadow-sm"
                        />
                    </div>
                    <div className="mt-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            onClick={handle2FASetupComplete}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                            Verificar y Activar
                        </button>
                        <button
                            type="button"
                            onClick={() => setShow2FAModal(false)}
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-500 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-white hover:bg-gray-600 sm:mt-0 sm:w-auto sm:text-sm"
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default PartnerSecurity;