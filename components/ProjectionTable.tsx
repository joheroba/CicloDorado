import React from 'react';
import type { Cycle } from '../types';
import { CycleStatus } from '../types';
import { CheckCircleIcon, ClockIcon, PlayCircleIcon, XCircleIcon, StarIcon } from './IconComponents';

interface ProjectionTableProps {
  cycles: Cycle[];
  metaCapital: number;
}

const statusConfig = {
  [CycleStatus.Planeado]: { text: 'Planeado', icon: ClockIcon, color: 'text-gray-400', bgColor: 'bg-gray-700' },
  [CycleStatus.EnCurso]: { text: 'En Curso', icon: PlayCircleIcon, color: 'text-blue-400', bgColor: 'bg-blue-900/50' },
  [CycleStatus.Completado]: { text: 'Completado', icon: CheckCircleIcon, color: 'text-green-400', bgColor: 'bg-green-900/50' },
  [CycleStatus.Fallido]: { text: 'Fallido', icon: XCircleIcon, color: 'text-red-400', bgColor: 'bg-red-900/50' },
};

const ProjectionTable: React.FC<ProjectionTableProps> = ({ cycles, metaCapital }) => {
  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return 'N/A';
    return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg h-full" data-tour-id="projection-table">
      <h3 className="text-xl font-bold text-amber-400 mb-4">Tabla de Crecimiento Proyectada</h3>
      <div className="flex justify-between items-baseline mb-4 text-gray-300">
        <span className="font-semibold">Meta Final:</span>
        <span className="text-lg font-bold text-green-400 flex items-center">
            <StarIcon className="w-5 h-5 mr-1"/>
            {formatCurrency(metaCapital)}
        </span>
      </div>
      <div className="overflow-auto max-h-[70vh] pr-2">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-amber-300 uppercase bg-gray-700 sticky top-0">
            <tr>
              <th scope="col" className="px-4 py-3">Ciclo</th>
              <th scope="col" className="px-4 py-3">Capital Inicial</th>
              <th scope="col" className="px-4 py-3">Capital Final</th>
              <th scope="col" className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {cycles.map((cycle) => {
              const config = statusConfig[cycle.estado];
              const isCurrent = cycle.estado === CycleStatus.EnCurso;
              const capitalFinal = cycle.capitalFinalReal !== undefined ? cycle.capitalFinalReal : cycle.capitalFinalProyectado;
              
              return (
                <tr key={cycle.id} className={`border-b border-gray-700 ${isCurrent ? 'bg-gray-900' : ''}`}>
                  <td className="px-4 py-3 font-medium text-white">#{cycle.numCiclo}</td>
                  <td className="px-4 py-3">{formatCurrency(cycle.capitalInicialCiclo)}</td>
                  <td className={`px-4 py-3 font-semibold ${cycle.capitalFinalReal !== undefined ? 'text-green-400' : 'text-gray-400'}`}>
                    {formatCurrency(capitalFinal)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}>
                      <config.icon className="w-4 h-4 mr-1.5" />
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