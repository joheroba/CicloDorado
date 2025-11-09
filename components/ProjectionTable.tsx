import React, { useState, useEffect } from 'react';
import type { Cycle, UserConfig } from '../types';
import { CycleStatus } from '../types';
import { CheckCircleIcon, ClockIcon, PlayCircleIcon, XCircleIcon, StarIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from './IconComponents';
import { formatCurrency } from './utils';

interface ProjectionTableProps {
  cycles: Cycle[];
  userConfig: UserConfig;
  onConfigChange: (update: Partial<UserConfig>) => void;
}

const statusConfig = {
  [CycleStatus.Planeado]: { text: 'Planeado', icon: ClockIcon, color: 'text-gray-400', bgColor: 'bg-gray-700' },
  [CycleStatus.EnCurso]: { text: 'En Curso', icon: PlayCircleIcon, color: 'text-blue-400', bgColor: 'bg-blue-900/50' },
  [CycleStatus.Completado]: { text: 'Completado', icon: CheckCircleIcon, color: 'text-green-400', bgColor: 'bg-green-900/50' },
  [CycleStatus.Fallido]: { text: 'Fallido', icon: XCircleIcon, color: 'text-red-400', bgColor: 'bg-red-900/50' },
};

const ProjectionTable: React.FC<ProjectionTableProps> = ({ cycles, userConfig, onConfigChange }) => {
  const { metaCapital, currency, tasaCrecimientoEst } = userConfig;
  const [localTasa, setLocalTasa] = useState(tasaCrecimientoEst.toString());

  useEffect(() => {
    setLocalTasa(tasaCrecimientoEst.toString());
  }, [tasaCrecimientoEst]);

  const handleTasaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalTasa(e.target.value);
  };
  
  const handleTasaUpdate = () => {
    const newTasa = parseFloat(localTasa);
    if (!isNaN(newTasa) && newTasa > 0) {
      onConfigChange({ tasaCrecimientoEst: newTasa });
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg h-full flex flex-col" data-tour-id="projection-table">
      <h3 className="text-xl font-bold text-amber-400 mb-4">Tabla de Crecimiento Proyectada</h3>
      
      <div className="space-y-4 mb-4">
        <div className="flex justify-between items-baseline text-gray-300">
          <span className="font-semibold">Meta Final:</span>
          <span className="text-lg font-bold text-green-400 flex items-center">
              <StarIcon className="w-5 h-5 mr-1"/>
              {formatCurrency(metaCapital, currency)}
          </span>
        </div>
         <div className="bg-gray-700/50 p-3 rounded-lg">
            <label htmlFor="tasaCrecimientoEst" className="block text-sm font-medium text-amber-300 mb-1">Tasa de Crecimiento Estimada</label>
            <div className="flex items-center space-x-2">
                 <input
                    type="number"
                    name="tasaCrecimientoEst"
                    id="tasaCrecimientoEst"
                    step="0.0001"
                    value={localTasa}
                    onChange={handleTasaChange}
                    className="w-full bg-gray-800/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-sm text-gray-200 placeholder-gray-500"
                />
                <button onClick={handleTasaUpdate} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold">
                    Actualizar
                </button>
            </div>
        </div>
      </div>

      <div className="overflow-auto flex-grow pr-2">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-amber-300 uppercase bg-gray-700/50 font-semibold sticky top-0">
            <tr>
              <th scope="col" className="px-4 py-3">Ciclo</th>
              <th scope="col" className="px-4 py-3">Capital Final</th>
              <th scope="col" className="px-4 py-3">ROI Real</th>
              <th scope="col" className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {cycles.map((cycle) => {
              const config = statusConfig[cycle.estado];
              const isCurrent = cycle.estado === CycleStatus.EnCurso;
              const capitalFinal = cycle.capitalFinalReal !== undefined ? cycle.capitalFinalReal : cycle.capitalFinalProyectado;
              
              let roi = null;
              if(cycle.estado === CycleStatus.Completado && cycle.capitalFinalReal) {
                roi = ((cycle.capitalFinalReal - cycle.capitalInicialCiclo) / cycle.capitalInicialCiclo);
              }

              return (
                <tr key={cycle.id} className={`border-b border-gray-700 odd:bg-gray-800/50 hover:bg-gray-700/50 transition-colors ${isCurrent ? 'bg-blue-900/40' : ''}`}>
                  <td className="px-4 py-4 font-medium text-white">
                    <div className="flex flex-col">
                        <span>#{cycle.numCiclo}</span>
                        <span className="text-xs text-gray-500">{formatCurrency(cycle.capitalInicialCiclo, currency)}</span>
                    </div>
                  </td>
                  <td className={`px-4 py-4 font-semibold ${cycle.capitalFinalReal !== undefined ? 'text-green-400' : 'text-gray-400'}`}>
                    {formatCurrency(capitalFinal, currency)}
                  </td>
                   <td className="px-4 py-4">
                    {roi !== null ? (
                        <span className={`inline-flex items-center font-bold text-xs ${roi >= tasaCrecimientoEst ? 'text-green-400' : 'text-red-400'}`}>
                           {roi >= tasaCrecimientoEst ? <ArrowTrendingUpIcon className="w-4 h-4 mr-1"/> : <ArrowTrendingDownIcon className="w-4 h-4 mr-1"/>}
                           {(roi * 100).toFixed(2)}%
                        </span>
                    ) : (
                        <span className="text-xs text-gray-500">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}>
                      <config.icon className="w-3 h-3 mr-1.5" />
                      {config.text}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProjectionTable;