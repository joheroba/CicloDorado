import type { TourStep } from './types';

export const tourSteps: TourStep[] = [
  {
    selector: '[data-tour-id="setup-form"]',
    title: 'Paso 1: Configuración Inicial',
    content: 'Aquí es donde todo comienza. Ingresa tu meta de capital, tu capital inicial y tu tasa de crecimiento estimada para que podamos proyectar tu camino.',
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
    selector: '[data-tour-id="vault-tab"]',
    title: 'Paso 5: La Bóveda de Activos',
    content: 'Vamos a una de nuestras herramientas más poderosas: la Bóveda.',
    action: () => { window.location.hash = '#/vault'; },
  },
  {
    selector: '[data-tour-id="vault-view"]',
    title: 'Tu Bóveda Digital',
    content: 'Aquí puedes "digitalizar" tus joyas. Déjalas en custodia segura con un Socio y podrás empeñarlas, transferirlas o recuperarlas, todo desde la app.',
  },
  {
    selector: '[data-tour-id="wallet-tab"]',
    title: 'Paso 6: Tu Billetera Digital',
    content: 'Esta es tu nueva Billetera. Será el centro de todas tus transacciones, tanto en moneda local como en las futuras criptomonedas.',
    action: () => { window.location.hash = '#/wallet'; },
  },
   {
    selector: '[data-tour-id="analytics-tab"]',
    title: 'Paso 7: Análisis y Optimización',
    content: 'Veamos cómo puedes mejorar tu estrategia.',
    action: () => { window.location.hash = '#/analytics'; },
  },
  {
    selector: '[data-tour-id="ai-assistant"]',
    title: 'Asistente de Estrategia IA',
    content: 'Nuestra IA analiza tu rendimiento y te da recomendaciones personalizadas para que ajustes tu estrategia y alcances tu meta más rápido.',
  },
  {
    selector: '[data-tour-id="explorer-view"]',
    title: 'Paso 8: Explorador de Mercado',
    content: 'Es hora de explorar el mercado para encontrar oportunidades y gestionar tu presencia como socio.',
    action: () => { window.location.hash = '#/explorer'; },
  },
  {
    selector: '[data-tour-id="partner-list"]',
    title: 'Localizador de Opciones',
    content: 'Localiza socios verificados cerca de ti, compara su tasación del día y encuentra las mejores ofertas para maximizar tu ganancia en cada ciclo.',
  },
  {
    selector: '[data-tour-id="partner-portal"]',
    title: 'Portal para Socios',
    content: 'Si eres dueño de una casa de empeño o joyería, este es tu centro de control. Nuestro asistente te guiará para configurar tu perfil y podrás gestionar tu seguridad.',
  },
  {
    selector: '[data-tour-id="profile-tab"]',
    title: 'Paso 9: Perfil y Seguridad',
    content: 'Finalmente, gestiona tu identidad, cumplimiento y las nuevas capas de seguridad de tu cuenta.',
    action: () => { window.location.hash = '#/profile'; },
  },
   {
    selector: '[data-tour-id="kyc-section"]',
    title: 'Verificación de Identidad (KYC)',
    content: 'Completa tu verificación para desbloquear transacciones más rápidas y seguras. Es un paso crucial para la confianza en el ecosistema.',
  },
   {
    selector: '[data-tour-id="advanced-security"]',
    title: 'Seguridad Avanzada',
    content: 'Hemos añadido opciones como 2FA y biometría para proteger tu cuenta al máximo. ¡Actívalas para tu tranquilidad!',
  },
];