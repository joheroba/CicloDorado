import React, { useState, useCallback } from 'react';
import type { UserConfig, PartnerProfile, Wallet } from './types';
import { KycStatus, AssetStatus } from './types';
import Setup from './components/Setup';
import Dashboard from './components/Dashboard';
import Welcome from './components/Welcome';
import TourGuide from './components/TourGuide';
import { tourSteps } from './components/tourSteps';
import { GoldBarIcon, GlobeAltIcon } from './components/IconComponents';

const demoUserConfig: UserConfig = {
  metaCapital: 150000,
  dlpDia: 25,
  capitalInicialBase: 5000,
  tasaCrecimientoEst: 0.2589,
  kycStatus: KycStatus.Verified,
  userRating: 4.8,
  userReviewCount: 12,
  email: 'usuario.demo@ciclodorado.com',
  emailVerified: false,
  assets: [
    { id: 'asset-1', name: 'Reloj de Oro 18k', declaredValue: 7500, status: AssetStatus.WithUser, location: 'Usuario', history: [
        { timestamp: new Date(Date.now() - 86400000 * 5).toISOString(), event: 'Rescatado de Bóveda', details: 'Movimiento a domicilio del usuario.'},
        { timestamp: new Date(Date.now() - 86400000 * 10).toISOString(), event: 'Activo Registrado', details: 'Valor inicial declarado.'},
    ]},
    { id: 'asset-2', name: 'Juego de Aretes con Gemas', declaredValue: 4200, status: AssetStatus.InVault, location: 'PrestaMax Centro Cívico', history: [
        { timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), event: 'Depositado en Bóveda', details: 'Custodia en PrestaMax Centro Cívico.'},
        { timestamp: new Date(Date.now() - 86400000 * 15).toISOString(), event: 'Activo Registrado', details: 'Valor inicial declarado.'},
    ]},
    { id: 'asset-3', name: 'Lingote de Oro 24k', declaredValue: 28000, status: AssetStatus.InVault, location: 'Mi Tío Empeños', history: [
        { timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), event: 'Depositado en Bóveda', details: 'Custodia en Mi Tío Empeños.'},
        { timestamp: new Date(Date.now() - 86400000 * 20).toISOString(), event: 'Activo Registrado', details: 'Valor inicial declarado.'},
    ]},
  ],
  bankAccount: { bankName: 'Banco de Crédito del Perú', accountNumber: '191-12345678-0-99', cci: '00219100123456780998' },
  limiteCredito: 20000,
  twoFactorEnabled: false,
  biometricEnabled: false,
  crossDeviceVerified: false,
  currency: 'PEN',
  country: 'PE',
  wallets: [
    { id: 'wallet-main-pen', name: 'Billetera Principal (PEN)', assets: [{ id: 'asset-pen', symbol: 'PEN', name: 'Soles', balance: 1250.75 }] },
    { id: 'wallet-crypto', name: 'Billetera Crypto', assets: [
      { id: 'asset-usdt', symbol: 'USDT', name: 'Tether', balance: 350.50 },
      { id: 'asset-btc', symbol: 'BTC', name: 'Bitcoin', balance: 0.005 },
    ]},
  ],
  publicProfileSettings: {
    showRating: true,
    showKycStatus: true,
    showCycleCount: false,
  },
};

const demoPartnerProfile: PartnerProfile = {
  id: 'partner-1',
  companyName: 'PrestaMax S.A.C.',
  ruc: '20123456789',
  address: 'Av. Garcilaso de la Vega 1351, Lima',
  contactEmail: 'socios@prestamax.com',
  emailVerified: true,
  twoFactorEnabled: false,
  biometricEnabled: false,
  crossDeviceVerified: false,
  managedPawnShopIds: ['ps1'],
  businessName: 'PrestaMax',
  setupProgress: 25,
  automatedPolicies: [
    { id: 'policy-1', condition: 'SI Calificación de Usuario ≥ 4.9 estrellas', action: 'ENTONCES Ofrecer 5% de descuento en la tasa de interés.', enabled: true },
    { id: 'policy-2', condition: 'SI Precio del Oro (Global) aumenta > 3% en 24h', action: 'ENTONCES Aumentar valor de tasación en 2%.', enabled: true },
    { id: 'policy-3', condition: 'SI Usuario completa > 10 ciclos exitosos', action: 'ENTONCES Acceso a Servicio de Logística Premium gratuito.', enabled: false },
  ],
  specialOffer: '10% de descuento para nuevos clientes de Ciclo Dorado.',
  currency: 'PEN',
  country: 'PE',
  wallets: [{ id: 'wallet-partner-pen', name: 'Cuenta de Operaciones (PEN)', assets: [{id: 'asset-pen-p', symbol: 'PEN', name: 'Soles', balance: 250000}]}],
  publicProfileSettings: {
    showDailyRate: true,
    showSpecialOffers: true,
  },
};

const MarketSwitcher: React.FC<{ userConfig: UserConfig; onUserConfigUpdate: (update: Partial<UserConfig>) => void; }> = ({ userConfig, onUserConfigUpdate }) => {
  const handleMarketChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [country, currency] = e.target.value.split(',') as [UserConfig['country'], UserConfig['currency']];
    onUserConfigUpdate({ country, currency });
  };
  
  const currentValue = `${userConfig.country},${userConfig.currency}`;

  return (
    <div className="flex items-center space-x-2">
      <GlobeAltIcon className="h-5 w-5 text-gray-400" />
      <select 
        onChange={handleMarketChange}
        value={currentValue}
        className="bg-gray-800 border-gray-700 text-white text-sm rounded-lg focus:ring-amber-500 focus:border-amber-500 block w-full p-2"
      >
        <option value="PE,PEN">Mercado: Perú (PEN)</option>
        <option value="US,USD">Mercado: USA (USD)</option>
      </select>
    </div>
  );
};


const App: React.FC = () => {
  const [userConfig, setUserConfig] = useState<UserConfig | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(demoPartnerProfile);
  const [userPath, setUserPath] = useState<'credit' | 'own' | null>(null);
  
  // Tour State
  const [isTourActive, setIsTourActive] = useState(false);
  const [currentTourStep, setCurrentTourStep] = useState(0);

  const startTour = useCallback(() => {
    setUserPath('credit'); // Use a path that shows all features for the demo
    setUserConfig(demoUserConfig);
    setCurrentTourStep(0);
    setIsTourActive(true);
  }, []);

  const endTour = useCallback(() => {
    setIsTourActive(false);
    setUserConfig(null);
    setUserPath(null);
  }, []);

  const nextStep = useCallback(() => {
    const stepAction = tourSteps[currentTourStep]?.action;
    
    const advance = () => {
      if (currentTourStep < tourSteps.length - 1) {
        setCurrentTourStep(currentTourStep + 1);
      } else {
        endTour();
      }
    };

    if (stepAction) {
      stepAction();
      // Add a small delay to allow the DOM to update after a hash change action.
      setTimeout(advance, 150);
    } else {
      advance();
    }
  }, [currentTourStep, endTour]);

  const prevStep = useCallback(() => {
    if (currentTourStep > 0) {
      setCurrentTourStep(currentTourStep - 1);
    }
  }, [currentTourStep]);


  const handleSetupComplete = (config: Omit<UserConfig, 'kycStatus' | 'userRating' | 'userReviewCount' | 'assets' | 'email' | 'emailVerified' | 'twoFactorEnabled' | 'biometricEnabled' | 'crossDeviceVerified' | 'currency' | 'country' | 'wallets' | 'publicProfileSettings'>) => {
    setUserConfig({
      ...config,
      kycStatus: KycStatus.NotVerified,
      userRating: 4.8,
      userReviewCount: 12,
      email: 'nuevo.usuario@ciclodorado.com',
      emailVerified: false,
      assets: [
        { id: 'asset-1', name: 'Reloj de Oro 18k', declaredValue: 7500, status: AssetStatus.WithUser, location: 'Usuario', history: [{ timestamp: new Date().toISOString(), event: 'Activo Registrado' }] },
        { id: 'asset-2', name: 'Juego de Aretes con Gemas', declaredValue: 4200, status: AssetStatus.InVault, location: 'PrestaMax Centro Cívico', history: [{ timestamp: new Date().toISOString(), event: 'Activo Registrado' }] },
      ],
      twoFactorEnabled: false,
      biometricEnabled: false,
      crossDeviceVerified: false,
      currency: 'PEN',
      country: 'PE',
      wallets: [{ id: 'wallet-main-pen', name: 'Billetera Principal (PEN)', assets: [{ id: 'asset-pen', symbol: 'PEN', name: 'Soles', balance: 0 }] }],
      publicProfileSettings: { showRating: true, showKycStatus: true, showCycleCount: false },
    });
  };
  
  const handlePathSelect = (path: 'credit' | 'own') => {
    setUserPath(path);
  }

  const handleReset = () => {
    setUserConfig(null);
    setUserPath(null);
    setIsTourActive(false);
    localStorage.removeItem('cicloDoradoTourDisabled');
  }
  
  const handleUserConfigUpdate = useCallback((update: Partial<UserConfig>) => {
    setUserConfig(prevConfig => {
      if (!prevConfig) return null;
      // Handle nested objects like publicProfileSettings
      const newConfig = { ...prevConfig, ...update };
      if (update.publicProfileSettings) {
        newConfig.publicProfileSettings = { ...prevConfig.publicProfileSettings, ...update.publicProfileSettings };
      }
      return newConfig;
    });
  }, []);


  const handlePartnerProfileUpdate = (update: Partial<PartnerProfile>) => {
    if (partnerProfile) {
      setPartnerProfile(prevProfile => {
        if (!prevProfile) return null;
        const newProfile = { ...prevProfile, ...update };
        if (update.publicProfileSettings) {
// Fix: Corrected property access from kebab-case to camelCase.
            newProfile.publicProfileSettings = { ...prevProfile.publicProfileSettings, ...update.publicProfileSettings };
        }
        return newProfile;
      });
    }
  };
  
  const renderContent = () => {
    if (!userPath && !isTourActive) {
      return <Welcome onPathSelect={handlePathSelect} onStartTour={startTour} />;
    }
    if (!userConfig) {
      return <Setup onSetupComplete={handleSetupComplete} userPath={userPath!} />;
    }
    return <Dashboard 
             userConfig={userConfig} 
             partnerProfile={partnerProfile}
             onUserConfigUpdate={handleUserConfigUpdate}
             onPartnerProfileUpdate={handlePartnerProfileUpdate}
           />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <header className="flex justify-between items-center pb-6 border-b border-gray-700 mb-8">
        <div className="flex items-center space-x-3">
          <GoldBarIcon className="h-8 w-8 text-amber-400" />
          <h1 className="text-2xl sm:text-3xl font-bold text-amber-400 tracking-wider">
            Ciclo Dorado
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          {userConfig && <MarketSwitcher userConfig={userConfig} onUserConfigUpdate={handleUserConfigUpdate} />}
          {(userConfig || userPath) && (
             <button 
               onClick={handleReset} 
               className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition-colors duration-300 text-sm font-semibold"
             >
               Reiniciar Simulación
             </button>
          )}
        </div>
      </header>
      <main>
        {renderContent()}
      </main>
      <footer className="text-center mt-12 text-gray-500 text-xs">
        <p>Plataforma de Capitalización por Arbitraje de Joyas. Use bajo su propio riesgo.</p>
        <p>&copy; {new Date().getFullYear()} Ciclo Dorado. Todos los derechos reservados.</p>
      </footer>

      {isTourActive && (
        <TourGuide
          step={tourSteps[currentTourStep]}
          currentStepIndex={currentTourStep}
          totalSteps={tourSteps.length}
          onNext={nextStep}
          onPrev={prevStep}
          onStop={endTour}
        />
      )}
    </div>
  );
};

export default App;