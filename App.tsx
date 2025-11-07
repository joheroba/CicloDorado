import React, { useState, useCallback } from 'react';
import type { UserConfig, BankAccount, Asset } from './types';
import { KycStatus, AssetStatus } from './types';
import Setup from './components/Setup';
import Dashboard from './components/Dashboard';
import Welcome from './components/Welcome';
import TourGuide from './components/TourGuide';
import { tourSteps } from './components/tourSteps';
import { GoldBarIcon } from './components/IconComponents';

const demoUserConfig: UserConfig = {
  metaCapital: 150000,
  dlpDia: 25,
  capitalInicialBase: 5000,
  tasaCrecimientoEst: 0.2589,
  kycStatus: KycStatus.Verified,
  userRating: 4.8,
  userReviewCount: 12,
  assets: [
    { id: 'asset-1', name: 'Reloj de Oro 18k', declaredValue: 7500, status: AssetStatus.WithUser, location: 'Usuario' },
    { id: 'asset-2', name: 'Juego de Aretes con Gemas', declaredValue: 4200, status: AssetStatus.InVault, location: 'PrestaMax Centro Cívico' },
    { id: 'asset-3', name: 'Lingote de Oro 24k', declaredValue: 28000, status: AssetStatus.InVault, location: 'Mi Tío Empeños' },
  ],
  bankAccount: { bankName: 'Banco de Crédito del Perú', accountNumber: '191-12345678-0-99', cci: '00219100123456780998' },
  limiteCredito: 20000,
};

const App: React.FC = () => {
  const [userConfig, setUserConfig] = useState<UserConfig | null>(null);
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


  const handleSetupComplete = (config: Omit<UserConfig, 'kycStatus' | 'userRating' | 'userReviewCount' | 'assets'>) => {
    setUserConfig({
      ...config,
      kycStatus: KycStatus.NotVerified,
      userRating: 4.8,
      userReviewCount: 12,
      assets: [
        { id: 'asset-1', name: 'Reloj de Oro 18k', declaredValue: 7500, status: AssetStatus.WithUser, location: 'Usuario' },
        { id: 'asset-2', name: 'Juego de Aretes con Gemas', declaredValue: 4200, status: AssetStatus.InVault, location: 'PrestaMax Centro Cívico' },
      ]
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

  const handleKycUpdate = (status: KycStatus) => {
    if (userConfig) {
      setUserConfig({ ...userConfig, kycStatus: status });
    }
  }

  const handleBankAccountUpdate = (account?: BankAccount) => {
    if (userConfig) {
      setUserConfig({ ...userConfig, bankAccount: account });
    }
  }
  
  const handleAssetUpdate = (updatedAssets: Asset[]) => {
    if (userConfig) {
      setUserConfig({ ...userConfig, assets: updatedAssets });
    }
  }
  
  const renderContent = () => {
    if (!userPath && !isTourActive) {
      return <Welcome onPathSelect={handlePathSelect} onStartTour={startTour} />;
    }
    if (!userConfig) {
      return <Setup onSetupComplete={handleSetupComplete} userPath={userPath!} />;
    }
    return <Dashboard 
             userConfig={userConfig} 
             onKycUpdate={handleKycUpdate}
             onBankAccountUpdate={handleBankAccountUpdate}
             onAssetUpdate={handleAssetUpdate}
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
        {(userConfig || userPath) && (
           <button 
             onClick={handleReset} 
             className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition-colors duration-300 text-sm font-semibold"
           >
             Reiniciar Simulación
           </button>
        )}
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