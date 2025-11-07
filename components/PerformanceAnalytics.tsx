import React from 'react';
import type { Cycle, UserConfig } from '../types';
import { ChartBarIcon, StarIcon, WandMagicSparklesIcon } from './IconComponents';

interface PerformanceAnalyticsProps {
  completedCycles: Cycle[];
  userConfig: UserConfig;
}

const StatCard: React.FC<{ title: string; value: string; isPositive?: boolean, isNegative?: boolean, description: string }> = ({ title, value, isPositive, isNegative, description }) => {
    let valueColor = 'text-amber-300';
    if (isPositive) valueColor = 'text-green-400';
    if (isNegative) valueColor = 'text-red-400';

    return (
        <div className="bg-gray-700/50 p-5 rounded-lg">
            <h4 className="text-sm font-medium text-gray-400 truncate">{title}</h4>
            <p className={`mt-1 text-3xl font-semibold tracking-tight ${valueColor}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
    );
}

const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({ completedCycles, userConfig }) => {
  const [aiInsight, setAiInsight] = React.useState<{ observation: string; recommendation: string; steps: string[] } | null>(null);
  const [isLoadingAi, setIsLoadingAi] = React.useState(false);

  if (completedCycles.length === 0) {
    return (
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl text-center">
        <ChartBarIcon className="w-12 h-12 mx-auto text-gray-500" />
        <h3 className="mt-4 text-xl font-bold text-white">Análisis de Rendimiento</h3>
        <p className="mt-2 text-gray-400">Complete al menos un ciclo para ver sus estadísticas y análisis de rendimiento aquí.</p>
      </div>
    );
  }

  // KPI Calculations
  const totalProfit = completedCycles.reduce((acc, cycle) => {
    const profit = (cycle.capitalFinalReal || 0) - cycle.capitalInicialCiclo;
    return acc + profit;
  }, 0);

  const realGrowthRates = completedCycles.map(cycle => 
    ((cycle.capitalFinalReal || 0) / cycle.capitalInicialCiclo) - 1
  );
  
  const avgRealGrowthRate = realGrowthRates.reduce((a, b) => a + b, 0) / realGrowthRates.length;

  const bestCycle = completedCycles.reduce((best, current) => {
      const bestGrowth = ((best.capitalFinalReal || 0) / best.capitalInicialCiclo) -1;
      const currentGrowth = ((current.capitalFinalReal || 0) / current.capitalInicialCiclo) - 1;
      return currentGrowth > bestGrowth ? current : best;
  }, completedCycles[0]);
  const bestCycleGrowth = ((bestCycle.capitalFinalReal || 0) / bestCycle.capitalInicialCiclo) - 1;

  const handleAiAssistant = () => {
    setIsLoadingAi(true);
    // Simulate AI analysis
    setTimeout(() => {
        const growthDifference = avgRealGrowthRate - userConfig.tasaCrecimientoEst;
        let insight = {
            observation: `Tu tasa de crecimiento real promedio (${formatPercentage(avgRealGrowthRate)}) está alineada con lo proyectado. ¡Excelente trabajo manteniendo la disciplina!`,
            recommendation: "Para el siguiente nivel, considera optimizar los costos de interés. Una pequeña reducción puede tener un gran impacto a largo plazo.",
            steps: ["1. Usa el 'Explorador de Mercado' para comparar las tasas de interés de otros Socios Verificados.", "2. Antes de tu próximo empeño, negocia las condiciones basándote en tu buen historial."]
        };

        if (growthDifference < -0.02) { // Significantly underperforming
            insight = {
                observation: `He notado que tu tasa de crecimiento real promedio (${formatPercentage(avgRealGrowthRate)}) está por debajo de tu proyección (${formatPercentage(userConfig.tasaCrecimientoEst)}).`,
                recommendation: "La causa más común es una tasación por gramo más baja de la esperada. Es crucial diversificar y encontrar socios que ofrezcan mejores tasas.",
                steps: ["1. Visita la pestaña 'Mercado' y busca Socios Verificados con una 'Tasación Hoy' superior.", "2. Considera realizar tu próximo ciclo con un socio diferente para comparar resultados reales."]
            };
        } else if (growthDifference > 0.02) { // Significantly outperforming
             insight = {
                observation: `¡Felicidades! Tu tasa de crecimiento real promedio (${formatPercentage(avgRealGrowthRate)}) supera tu proyección (${formatPercentage(userConfig.tasaCrecimientoEst)}).`,
                recommendation: "Has encontrado un socio o una estrategia muy eficiente. El siguiente paso es escalar. Aumentar tu capital base por ciclo podría acelerar tu camino hacia la meta.",
                steps: ["1. Evalúa si puedes aumentar el 'Capital a Usar' de tu tarjeta de crédito de forma segura.", "2. Asegúrate de que tu 'Buffer de Capital' también crezca en proporción."]
            };
        }
        
        setAiInsight(insight);
        setIsLoadingAi(false);
    }, 1500);
  };

  const formatCurrency = (value: number) => value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
  const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-6">
       <div>
        <h2 className="text-3xl font-bold text-white flex items-center">
            <ChartBarIcon className="w-8 h-8 mr-3 text-amber-400"/>
            Análisis de Rendimiento
        </h2>
        <p className="text-gray-400 mt-1">Métricas clave calculadas a partir de tus {completedCycles.length} ciclo(s) completado(s).</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" data-tour-id="kpi-cards">
        <StatCard 
            title="Ganancia Neta Total" 
            value={formatCurrency(totalProfit)}
            isPositive={totalProfit > 0}
            description="Suma de las ganancias de todos los ciclos."
        />
        <StatCard 
            title="Tasa Crecimiento Real Promedio" 
            value={formatPercentage(avgRealGrowthRate)}
            isPositive
            description="Rendimiento promedio por ciclo."
        />
        <StatCard 
            title="Mejor Ciclo" 
            value={`#${bestCycle.numCiclo} (${formatPercentage(bestCycleGrowth)})`}
            description="El ciclo con el mayor rendimiento."
        />
      </div>

       <div className="pt-6" data-tour-id="ai-assistant">
            <div className="bg-gray-900/50 p-5 rounded-lg">
                <h4 className="text-lg font-semibold text-amber-300 flex items-center mb-3"><WandMagicSparklesIcon className="w-5 h-5 mr-2"/>Asistente de Estrategia IA</h4>
                
                {!aiInsight && (
                  <>
                    <p className="text-gray-400 text-sm mb-4">
                        Analiza tu rendimiento y recibe recomendaciones personalizadas para optimizar tu estrategia y alcanzar tu meta más rápido.
                    </p>
                    <button onClick={handleAiAssistant} disabled={isLoadingAi} className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors text-sm font-semibold disabled:bg-gray-500">
                        {isLoadingAi ? 'Analizando...' : 'Consultar Asistente IA'}
                    </button>
                  </>
                )}

                {aiInsight && (
                    <div className="space-y-4 text-sm">
                        <div>
                            <p className="font-semibold text-blue-300">Observación Clave:</p>
                            <p className="text-gray-300">{aiInsight.observation}</p>
                        </div>
                        <div>
                            <p className="font-semibold text-blue-300">Recomendación Estratégica:</p>
                            <p className="text-gray-300">{aiInsight.recommendation}</p>
                        </div>
                        <div>
                             <p className="font-semibold text-blue-300">Pasos a Seguir:</p>
                             <ul className="list-disc list-inside text-gray-300 space-y-1 mt-1">
                                {aiInsight.steps.map((step, i) => <li key={i}>{step}</li>)}
                             </ul>
                        </div>
                         <button onClick={() => setAiInsight(null)} className="text-xs text-gray-500 hover:text-gray-300 mt-2">Reiniciar análisis</button>
                    </div>
                )}
            </div>
        </div>

    </div>
  );
};

export default PerformanceAnalytics;