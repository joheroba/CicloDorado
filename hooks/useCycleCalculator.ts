
import { useCallback } from 'react';
import type { UserConfig, Cycle } from '../types';
import { CycleStatus, DocumentType } from '../types';

const useCycleCalculator = (config: UserConfig) => {

  const calculateInitialProjections = useCallback(() => {
    const cycles: Cycle[] = [];
    let currentCapital = config.capitalInicialBase;
    let cycleCount = 1;

    while (currentCapital < config.metaCapital) {
      const capitalFinalProyectado = currentCapital * (1 + config.tasaCrecimientoEst);
      cycles.push({
        id: `cycle-${cycleCount}-${Date.now()}`,
        numCiclo: cycleCount,
        capitalInicialCiclo: currentCapital,
        capitalFinalProyectado: capitalFinalProyectado,
        estado: CycleStatus.Planeado,
        details: {
            costoMembresiaProv: 22.73 // Example fixed value
        },
        documentation: [
            { tipo: DocumentType.ReciboCompra },
            { tipo: DocumentType.ContratoEmpeno },
            { tipo: DocumentType.VoucherPago },
        ]
      });
      currentCapital = capitalFinalProyectado;
      cycleCount++;
       if (cycleCount > 200) break; // Safety break
    }

    return cycles;
  }, [config]);

  return { calculateInitialProjections };
};

export default useCycleCalculator;
