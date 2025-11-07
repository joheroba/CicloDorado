import type { TourStep } from './types';

export const tourSteps: TourStep[] = [
  {
    selector: '[data-tour-id="setup-form"]',
    title: 'Paso 1: Configuración Inicial',
    content: 'Aquí es donde todo comienza. Ingresa tu meta de capital, tu capital inicial y tu tasa de crecimiento estimada para que podamos proyectar tu camino.',
    action: () => {
      // We are already on the welcome/setup page, but this shows how actions could work
      const setupButton = document.querySelector('button[type="submit"]') as HTMLElement;
      if (setupButton) {
        // In a real scenario, we might want to fill the form and click,
        // but for the demo, we use a pre-configured user.
      }
    }
  },
  {
    selector: '[data-tour-id="projection-table"]',
    title: 'Paso 2: Tabla de Proyección',
    content: 'Basado en tus datos, generamos una tabla con todos los ciclos que necesitarás para alcanzar tu meta. Es tu hoja de ruta hacia el éxito.',
  },
  {
    selector: '[data-tour-id="dashboard-tabs"]',
    title: 'Paso 3: Tu Panel de Mando',
    content: 'Este es tu centro de operaciones. Desde aquí puedes gestionar tu ciclo actual, analizar tu rendimiento, explorar el mercado y mucho más.',
  },
  {
    selector: '[data-tour-id="cycle-manager"]',
    title: 'Paso 4: Gestionando tu Ciclo Actual',
    content: 'Aquí te enfocas en la ejecución. Registra los detalles de tu operación, gestiona tus activos y completa el ciclo para avanzar hacia tu meta.',
  },
  {
    selector: '[data-tour-id="critical-dates"]',
    title: 'Fechas Críticas (Ruta Crédito)',
    content: 'Si usas una tarjeta de crédito, esta sección es vital. Te recordamos tu fecha de rescate y tu límite de pago para que nunca pagues intereses de más.',
  },
  {
    selector: '[data-tour-id="vault-tab"]',
    title: 'Paso 5: La Bóveda de Activos',
    content: 'Ahora vamos a una de nuestras herramientas más poderosas: la Bóveda.',
    action: () => {
       window.location.hash = '#/vault';
    },
  },
  {
    selector: '[data-tour-id="vault-view"]',
    title: 'Tu Bóveda Digital',
    content: 'Aquí puedes "digitalizar" tus joyas. Déjalas en custodia segura con un Socio y podrás empeñarlas, transferirlas o recuperarlas, todo desde la app.',
  },
   {
    selector: '[data-tour-id="analytics-tab"]',
    title: 'Paso 6: Análisis y Optimización',
    content: 'Veamos cómo puedes mejorar tu estrategia.',
    action: () => {
       window.location.hash = '#/analytics';
    },
  },
  {
    selector: '[data-tour-id="kpi-cards"]',
    title: 'Tus Indicadores Clave',
    content: 'Mide lo que importa: tu ganancia neta total, tu tasa de crecimiento real y el rendimiento de tus mejores ciclos.',
  },
  {
    selector: '[data-tour-id="ai-assistant"]',
    title: 'Asistente de Estrategia IA',
    content: 'Nuestra IA analiza tu rendimiento y te da recomendaciones personalizadas para que ajustes tu estrategia y alcances tu meta más rápido.',
  },
  {
    selector: '[data-tour-id="profile-tab"]',
    title: 'Paso 7: Seguridad y Cumplimiento',
    content: 'Finalmente, gestiona tu seguridad y cumple con la normativa.',
    action: () => {
       window.location.hash = '#/profile';
    },
  },
   {
    selector: '[data-tour-id="kyc-section"]',
    title: 'Verificación de Identidad (KYC)',
    content: 'Completa tu verificación para desbloquear transacciones más rápidas y seguras. Es un paso crucial para la confianza en el ecosistema.',
  },
   {
    selector: '[data-tour-id="bank-account-section"]',
    title: 'Gestión de Cuentas',
    content: 'Añade tu cuenta bancaria para recibir desembolsos y pagar rescates directamente desde la app, de forma segura y conveniente.',
  },
];
