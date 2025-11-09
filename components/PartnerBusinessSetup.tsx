import React, { useState, useEffect } from 'react';
import type { PartnerProfile } from '../types';
import { Cog6ToothIcon, CheckCircleIcon } from './IconComponents';

interface PartnerBusinessSetupProps {
  partnerProfile: PartnerProfile;
  onProfileUpdate: (update: Partial<PartnerProfile>) => void;
}

const chatSteps = [
  { key: 'businessName', question: '¡Hola! Soy tu asistente de configuración. Para empezar, ¿cuál es el nombre comercial de tu negocio?', placeholder: 'Ej: Joyería El Sol', type: 'text' },
  { key: 'logoUrl', question: '¡Genial! Ahora, por favor, pega un enlace a tu logo. (Simulación: pega cualquier URL de imagen)', placeholder: 'https://ejemplo.com/logo.png', type: 'text' },
  { key: 'missionStatement', question: 'Perfecto. ¿Cuál es la misión o la propuesta de valor de tu negocio? Sé breve y conciso.', placeholder: 'Ofrecemos tasaciones justas y transparentes...', type: 'textarea' },
  { key: 'policyDocumentUrl', question: 'Casi listos. Pega un enlace a tu documento de políticas (Términos y Condiciones, Políticas de Privacidad, etc.)', placeholder: 'https://ejemplo.com/politicas.pdf', type: 'text' },
];

const PublicProfileToggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void; }> = ({ label, enabled, onToggle }) => (
    <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-md">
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

const PartnerBusinessSetup: React.FC<PartnerBusinessSetupProps> = ({ partnerProfile, onProfileUpdate }) => {
  const { setupProgress, automatedPolicies, publicProfileSettings } = partnerProfile;
  
  const findNextStepIndex = () => {
    return chatSteps.findIndex(step => !partnerProfile[step.key as keyof PartnerProfile]);
  };
  
  const [currentStepIndex, setCurrentStepIndex] = useState(findNextStepIndex());
  const [inputValue, setInputValue] = useState('');
  
  useEffect(() => {
    setCurrentStepIndex(findNextStepIndex());
  }, [partnerProfile]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || currentStepIndex === -1) return;
    
    const currentStep = chatSteps[currentStepIndex];
    const newProgress = Math.round(((currentStepIndex + 1) / chatSteps.length) * 100);

    onProfileUpdate({
      [currentStep.key]: inputValue,
      setupProgress: newProgress,
    });
    
    setInputValue('');
  };

  const currentStep = currentStepIndex !== -1 ? chatSteps[currentStepIndex] : null;
  const inputClasses = "flex-grow bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-sm text-gray-200 placeholder-gray-500";


  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div>
        <h4 className="text-sm font-medium text-gray-300 mb-2">Progreso de Configuración</h4>
        <div className="w-full bg-gray-700 rounded-full h-2.5">
          <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${setupProgress}%`, transition: 'width 0.5s ease-in-out' }}></div>
        </div>
        <p className="text-right text-xs text-gray-400 mt-1">{setupProgress}% completado</p>
      </div>

      {/* Chat Assistant */}
      <div className="bg-gray-800/50 p-4 rounded-lg">
        <h4 className="text-lg font-semibold text-white mb-3">Asistente de Chat</h4>
        {currentStep ? (
          <div className="space-y-3">
            <div className="p-3 bg-gray-700 rounded-lg text-gray-300 text-sm">
              <p>{currentStep.question}</p>
            </div>
            <form onSubmit={handleSendMessage} className="flex space-x-2">
              {currentStep.type === 'textarea' ? (
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={currentStep.placeholder}
                  rows={2}
                  className={inputClasses}
                />
              ) : (
                <input
                  type={currentStep.type}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={currentStep.placeholder}
                  className={inputClasses}
                />
              )}
              <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
                Enviar
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center p-4 bg-green-900/50 rounded-lg">
            <CheckCircleIcon className="w-8 h-8 mx-auto text-green-400" />
            <p className="mt-2 font-semibold text-green-300">¡Configuración Completa!</p>
            <p className="text-sm text-gray-400">Tu perfil de negocio está listo.</p>
          </div>
        )}
      </div>

       {/* Public Visibility */}
      <div className="bg-gray-800/50 p-4 rounded-lg">
        <h4 className="text-lg font-semibold text-white mb-3">Visibilidad Pública</h4>
        <p className="text-sm text-gray-400 mb-4">Controla qué información comercial es visible para los usuarios en el Explorador de Mercado.</p>
        <div className="space-y-3">
           <PublicProfileToggle 
                label="Mostrar mi 'Tasación del Día' a los usuarios" 
                enabled={publicProfileSettings.showDailyRate} 
                onToggle={() => onProfileUpdate({ publicProfileSettings: { ...publicProfileSettings, showDailyRate: !publicProfileSettings.showDailyRate }})}
            />
            <PublicProfileToggle 
                label="Mostrar 'Ofertas Especiales' a los usuarios" 
                enabled={publicProfileSettings.showSpecialOffers} 
                onToggle={() => onProfileUpdate({ publicProfileSettings: { ...publicProfileSettings, showSpecialOffers: !publicProfileSettings.showSpecialOffers }})}
            />
        </div>
      </div>

      {/* Offer Management */}
      <div className="bg-gray-800/50 p-4 rounded-lg">
          <h4 className="text-lg font-semibold text-white mb-3">Gestión de Oferta Especial</h4>
          <p className="text-sm text-gray-400 mb-4">Crea o actualiza la oferta especial que se mostrará en tu perfil público para atraer más clientes.</p>
          <div>
              <label htmlFor="specialOffer" className="block text-sm font-medium text-gray-300">Texto de la Oferta</label>
              <input
                  type="text"
                  id="specialOffer"
                  value={partnerProfile.specialOffer || ''}
                  onChange={(e) => onProfileUpdate({ specialOffer: e.target.value })}
                  placeholder="Ej: 10% de descuento en la primera tasación"
                  className="mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-sm text-gray-200 placeholder-gray-500"
              />
          </div>
      </div>


      {/* Policy Automation */}
      <div className="bg-gray-800/50 p-4 rounded-lg">
        <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
            <Cog6ToothIcon className="w-5 h-5 mr-2" />
            Automatización de Políticas
        </h4>
        <p className="text-sm text-gray-400 mb-4">Crea reglas dinámicas para optimizar tus operaciones y gestionar riesgos. (Función en desarrollo)</p>
        <div className="space-y-3">
            {automatedPolicies.map(policy => (
                 <div key={policy.id} className="p-3 bg-gray-700 rounded-md text-sm text-gray-300 relative">
                    <p><span className="font-semibold text-blue-300">{policy.condition}</span></p>
                    <p><span className="font-semibold text-amber-300">{policy.action}</span></p>
                    <span className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full ${policy.enabled ? 'bg-green-500/20 text-green-300' : 'bg-gray-600 text-gray-400'}`}>
                        {policy.enabled ? 'Activa' : 'Inactiva'}
                    </span>
                 </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default PartnerBusinessSetup;