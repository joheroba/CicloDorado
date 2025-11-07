import React, { useState, useEffect } from 'react';
import { CreditCardIcon, BuildingLibraryIcon } from './IconComponents';

interface WelcomeProps {
  onPathSelect: (path: 'credit' | 'own') => void;
  onStartTour: () => void;
}

const PathButton: React.FC<{
    title: string;
    description: string;
    icon: React.ElementType;
    onClick: () => void;
}> = ({ title, description, icon: Icon, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="w-full text-left p-6 bg-gray-800 rounded-xl shadow-lg border-2 border-gray-700 hover:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300 transform hover:-translate-y-1"
        >
            <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-gray-700 flex items-center justify-center">
                    <Icon className="h-7 w-7 text-amber-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <p className="mt-1 text-gray-400">{description}</p>
                </div>
            </div>
        </button>
    )
}

const Welcome: React.FC<WelcomeProps> = ({ onPathSelect, onStartTour }) => {
  const [showTourOption, setShowTourOption] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    const tourDisabled = localStorage.getItem('cicloDoradoTourDisabled');
    if (tourDisabled !== 'true') {
      setShowTourOption(true);
    }
  }, []);

  const handlePathSelection = (path: 'credit' | 'own') => {
    if (dontShowAgain) {
      localStorage.setItem('cicloDoradoTourDisabled', 'true');
    }
    onPathSelect(path);
  };

  const paths = [
    {
      key: 'credit',
      title: "Usando una Tarjeta de Crédito",
      description: "Utilizaré mi línea de crédito como capital inicial. Necesito seguimiento de fechas de pago.",
      icon: CreditCardIcon,
    },
    {
      key: 'own',
      title: "Con Capital Propio",
      description: "Empezaré con mis ahorros, joyas heredadas u otro capital que ya poseo.",
      icon: BuildingLibraryIcon,
    }
  ];

  return (
    <div className="max-w-3xl mx-auto text-center">
      <h2 className="text-3xl font-bold text-amber-400 sm:text-4xl">
        Bienvenido a Ciclo Dorado
      </h2>
      <p className="mt-4 text-lg text-gray-300">
        Una plataforma de simulación para la capitalización estratégica de activos de valor.
      </p>

      {showTourOption && (
        <div className="mt-8 bg-gray-800 p-6 rounded-xl border border-amber-500/30">
          <h3 className="text-xl font-semibold text-amber-300">¿Primera vez aquí?</h3>
          <p className="mt-2 text-gray-400">Toma nuestro tour guiado para conocer todas las funcionalidades y el potencial de la plataforma en solo 2 minutos.</p>
          <button 
            onClick={onStartTour}
            className="mt-4 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold rounded-lg shadow-md transition-transform transform hover:scale-105"
          >
            Hacer un Tour Guiado
          </button>
           <div className="mt-4 flex items-center justify-center">
            <input
              id="dontShowAgain"
              name="dontShowAgain"
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="h-4 w-4 rounded border-gray-500 text-amber-600 focus:ring-amber-500 bg-gray-700"
            />
            <label htmlFor="dontShowAgain" className="ml-2 text-sm text-gray-500">
              No volver a mostrar el tour
            </label>
          </div>
        </div>
      )}

      <div className="mt-8 border-t border-gray-700 pt-8">
         <p className="text-lg text-gray-300 mb-6">
            Para iniciar la simulación, selecciona cómo planeas financiar tu capital inicial:
        </p>
        <div className="space-y-6">
            {paths.map((path) => (
            <PathButton
                key={path.key}
                title={path.title}
                description={path.description}
                icon={path.icon}
                onClick={() => handlePathSelection(path.key as 'credit' | 'own')}
            />
            ))}
        </div>
      </div>
    </div>
  );
};

export default Welcome;