import React, { useState, useEffect, useCallback } from 'react';
import type { UserConfig, Cycle, BankAccount, Asset, KycStatus, PartnerProfile, Wallet } from '../types';
import { CycleStatus, DocumentType } from '../types';
import ProjectionTable from './ProjectionTable';
import CycleManager from './CycleManager';
import PerformanceAnalytics from './PerformanceAnalytics';
import MarketExplorer from './MarketExplorer';
import UserProfile from './UserProfile';
import Vault from './Vault';
import WalletManager from './WalletManager';
import useCycleCalculator from '../hooks/useCycleCalculator';
import { ChartBarIcon, MapPinIcon, PlayCircleIcon, IdentificationIcon, VaultIcon, WalletIcon } from './IconComponents';

interface DashboardProps {
  userConfig: UserConfig;
  partnerProfile: PartnerProfile | null;
  onUserConfigUpdate: (update: Partial<UserConfig>) => void;
  onPartnerProfileUpdate: (update: Partial<PartnerProfile>) => void;
}

// Custom hook to read and react to URL hash changes
const useHash = () => {
  const [hash, setHash] = useState(() => window.location.hash);

  const handleHashChange = useCallback(() => {
    setHash(window.location.hash);
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [handleHashChange]);

  // Default to manager tab if hash is empty or just '#'
  if (!hash || hash === '#') {
    return '#/manager';
  }
  return hash;
};

const Dashboard: React.FC<DashboardProps> = ({ userConfig, partnerProfile, onUserConfigUpdate, onPartnerProfileUpdate }) => {
  const { calculateInitialProjections } = useCycleCalculator(userConfig);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [currentCycleIndex, setCurrentCycleIndex] = useState(0);
  
  const hash = useHash();
  const activeTab = hash.substring(2) || 'manager'; // Get tab name from hash (e.g., #/manager -> manager)

  useEffect(() => {
    const initialCycles = calculateInitialProjections();
    if (initialCycles.length > 0) {
      initialCycles[0].estado = CycleStatus.EnCurso;
    }
    setCycles(initialCycles);
    setCurrentCycleIndex(0);
  }, []); // Run only on initial mount
  
  const handleCycleCompletion = useCallback((updatedCycle: Cycle) => {
    setCycles(prevCycles => {
        const newCycles = [...prevCycles];
        const completedIndex = newCycles.findIndex(c => c.id === updatedCycle.id);

        if(completedIndex === -1) return newCycles;

        newCycles[completedIndex] = {
            ...updatedCycle,
            estado: CycleStatus.Completado,
        };
        
        let lastCapital = updatedCycle.capitalFinalReal!;
        for (let i = completedIndex + 1; i < newCycles.length; i++) {
            const newInitialCapital = lastCapital;
            const newProjectedFinal = newInitialCapital * (1 + userConfig.tasaCrecimientoEst);
            newCycles[i] = {
                ...newCycles[i],
                capitalInicialCiclo: newInitialCapital,
                capitalFinalProyectado: newProjectedFinal,
            };
            lastCapital = newProjectedFinal;
        }

        if (completedIndex + 1 < newCycles.length) {
            newCycles[completedIndex + 1].estado = CycleStatus.EnCurso;
            setCurrentCycleIndex(completedIndex + 1);
        } else {
             setCurrentCycleIndex(-1);
        }

        if (lastCapital < userConfig.metaCapital && completedIndex + 1 >= newCycles.length) {
            const newCycleNum = newCycles.length + 1;
            const newCycle: Cycle = {
                id: `cycle-${newCycleNum}-${Date.now()}`,
                numCiclo: newCycleNum,
                capitalInicialCiclo: lastCapital,
                capitalFinalProyectado: lastCapital * (1 + userConfig.tasaCrecimientoEst),
                estado: CycleStatus.EnCurso,
                details: { costoMembresiaProv: 22.73 },
                documentation: [
                    { tipo: DocumentType.ReciboCompra },
                    { tipo: DocumentType.ContratoEmpeno },
                    { tipo: DocumentType.VoucherPago },
                ]
            };
            newCycles.push(newCycle);
            setCurrentCycleIndex(newCycles.length - 1);
        }

        return newCycles;
    });
  }, [userConfig.tasaCrecimientoEst, userConfig.metaCapital]);
  
  const handleConfigAndRecalculate = (update: Partial<UserConfig>) => {
    const newConfig = { ...userConfig, ...update };
    onUserConfigUpdate(update);

    const completed = cycles.filter(c => c.estado === CycleStatus.Completado);
    let lastCapital = completed.length > 0
        ? completed[completed.length - 1].capitalFinalReal!
        : newConfig.capitalInicialBase;
    
    const newProjectedCycles: Cycle[] = [];
    let cycleCount = completed.length + 1;
    let safetyBreak = 0;

    while (lastCapital < newConfig.metaCapital && safetyBreak < 200) {
      const capitalFinalProyectado = lastCapital * (1 + newConfig.tasaCrecimientoEst);
      newProjectedCycles.push({
        id: `cycle-${cycleCount}-${Date.now()}`,
        numCiclo: cycleCount,
        capitalInicialCiclo: lastCapital,
        capitalFinalProyectado: capitalFinalProyectado,
        estado: CycleStatus.Planeado,
        details: { costoMembresiaProv: 22.73 },
        documentation: [
            { tipo: DocumentType.ReciboCompra },
            { tipo: DocumentType.ContratoEmpeno },
            { tipo: DocumentType.VoucherPago },
        ]
      });
      lastCapital = capitalFinalProyectado;
      cycleCount++;
      safetyBreak++;
    }

    if (newProjectedCycles.length > 0) {
      newProjectedCycles[0].estado = CycleStatus.EnCurso;
    }
    
    const finalCycles = [...completed, ...newProjectedCycles];
    setCycles(finalCycles);
    
    const newCurrentIndex = finalCycles.findIndex(c => c.estado === CycleStatus.EnCurso);
    setCurrentCycleIndex(newCurrentIndex);
  };


  const currentCycle = cycles[currentCycleIndex];
  const completedCycles = cycles.filter(c => c.estado === CycleStatus.Completado);

  const renderActiveContent = () => {
    switch(activeTab) {
        case 'manager':
            return currentCycle ? (
                <div data-tour-id="cycle-manager">
                    <CycleManager 
                        key={currentCycle.id} 
                        cycle={currentCycle} 
                        userConfig={userConfig}
                        onCompleteCycle={handleCycleCompletion}
                        onUserConfigUpdate={onUserConfigUpdate}
                    />
                </div>
            ) : (
                <div className="bg-gray-800 p-8 rounded-xl shadow-lg text-center">
                    <h3 className="text-2xl font-bold text-green-400">¡Meta Alcanzada!</h3>
                    <p className="text-gray-300 mt-2">Felicidades, has completado todos los ciclos y alcanzado tu objetivo de capitalización.</p>
                </div>
            );
        case 'analytics':
            return <div data-tour-id="analytics-view"><PerformanceAnalytics completedCycles={completedCycles} userConfig={userConfig} /></div>;
        case 'explorer':
            return <div data-tour-id="explorer-view"><MarketExplorer partnerProfile={partnerProfile} onPartnerProfileUpdate={onPartnerProfileUpdate} userConfig={userConfig} /></div>;
        case 'profile':
            return <div data-tour-id="profile-view"><UserProfile userConfig={userConfig} onUserConfigUpdate={onUserConfigUpdate} completedCycles={completedCycles} /></div>;
        case 'vault':
            return <div data-tour-id="vault-view"><Vault userConfig={userConfig} onUserConfigUpdate={onUserConfigUpdate} /></div>;
        case 'wallet':
            return <div data-tour-id="wallet-view"><WalletManager userConfig={userConfig} onUserConfigUpdate={onUserConfigUpdate} /></div>;
        default:
             // Fallback to manager view for unknown hashes
            return currentCycle ? <CycleManager 
                                        key={currentCycle.id} 
                                        cycle={currentCycle} 
                                        userConfig={userConfig} 
                                        onCompleteCycle={handleCycleCompletion}
                                        onUserConfigUpdate={onUserConfigUpdate}
                                     /> : null;
    }
  }

  const TabLink = ({ tabName, currentTab, icon: Icon, label, tourId }: any) => (
      <a
        href={`#/${tabName}`}
        data-tour-id={tourId}
        className={`whitespace-nowrap pb-3 pt-4 px-1 border-b-2 font-medium text-sm flex items-center
            ${currentTab === tabName ? 'border-amber-400 text-amber-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}
      >
        <Icon className="w-5 h-5 mr-2" />
        {label}
      </a>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
           <div className="mb-4 border-b border-gray-700 overflow-x-auto" data-tour-id="dashboard-tabs">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <TabLink tabName="manager" currentTab={activeTab} icon={PlayCircleIcon} label="Ciclo Actual" tourId="manager-tab" />
                    <TabLink tabName="vault" currentTab={activeTab} icon={VaultIcon} label="Mi Bóveda" tourId="vault-tab" />
                    <TabLink tabName="wallet" currentTab={activeTab} icon={WalletIcon} label="Billetera" tourId="wallet-tab" />
                    <TabLink tabName="analytics" currentTab={activeTab} icon={ChartBarIcon} label="Análisis" tourId="analytics-tab"/>
                    <TabLink tabName="explorer" currentTab={activeTab} icon={MapPinIcon} label="Mercado" />
                    <TabLink tabName="profile" currentTab={activeTab} icon={IdentificationIcon} label="Mi Perfil" tourId="profile-tab" />
                </nav>
            </div>
            <div className="transition-opacity duration-300">
                {renderActiveContent()}
            </div>
        </div>
        <div className="lg:col-span-1">
          <ProjectionTable cycles={cycles} userConfig={userConfig} onConfigChange={handleConfigAndRecalculate} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;