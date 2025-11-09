export enum KycStatus {
  NotVerified = 'No Verificado',
  Pending = 'Pendiente',
  Verified = 'Verificado',
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  cci: string;
}

export enum AssetStatus {
  WithUser = 'Con el Usuario',
  InVault = 'En Bóveda',
  InTransit = 'En Tránsito',
}

export interface AssetHistoryEvent {
  timestamp: string;
  event: string;
  details?: string;
}

export interface Asset {
  id: string;
  name: string;
  declaredValue: number;
  status: AssetStatus;
  location: string; // Partner's name or 'Usuario'
  history?: AssetHistoryEvent[];
}

export interface WalletAsset {
  id: string;
  symbol: 'PEN' | 'USD' | 'USDT' | 'BTC' | 'KAI';
  name: string;
  balance: number;
}

export interface Wallet {
  id: string;
  name: string;
  assets: WalletAsset[];
}

export interface UserConfig {
  metaCapital: number;
  dlpDia: number;
  capitalInicialBase: number;
  tasaCrecimientoEst: number;
  kycStatus: KycStatus;
  userRating: number;
  userReviewCount: number;
  email: string;
  emailVerified: boolean;
  bankAccount?: BankAccount;
  assets: Asset[];
  limiteCredito?: number;
  // New Security Features
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  crossDeviceVerified: boolean;
  // Internationalization & Multi-currency
  currency: 'PEN' | 'USD';
  country: 'PE' | 'US';
  wallets: Wallet[];
  publicProfileSettings: {
    showRating: boolean;
    showKycStatus: boolean;
    showCycleCount: boolean;
  };
}

export enum CycleStatus {
  Planeado = 'Planeado',
  EnCurso = 'En Curso',
  Completado = 'Completado',
  Fallido = 'Fallido',
}

export interface Cycle {
  id: string;
  numCiclo: number;
  capitalInicialCiclo: number;
  capitalFinalProyectado: number;
  capitalFinalReal?: number;
  estado: CycleStatus;
  details: CycleDetail;
  documentation: Documentation[];
}

export interface CycleDetail {
  gramosComprados?: number;
  empenoTasacionReal?: number;
  costoInteresesReal?: number;
  costoMembresiaProv: number;
  fechaPagoTarjeta?: Date;
}

export enum DocumentType {
  ReciboCompra = 'Recibo Compra',
  ContratoEmpeno = 'Contrato Empeño',
  VoucherPago = 'Voucher Pago',
  SustentoBuffer = 'Sustento Buffer',
}

export interface Documentation {
  tipo: DocumentType;
  urlArchivo?: string;
}

export interface PawnShop {
    id: string;
    name: string;
    address: string;
    rating: number;
    reviewCount: number;
    distance: string;
    isVerified?: boolean;
    dailyRate?: number;
    specialOffer?: string;
}

export enum ServiceLevel {
  Standard = 'Estándar',
  Premium = 'Premium',
}

export interface LogisticsRequest {
  id: string;
  assetName: string;
  from: string;
  to: string;
  status: 'Solicitado' | 'En Ruta' | 'Entregado';
  serviceLevel: ServiceLevel;
  insuredValue: number;
  serviceFee: number;
}

export interface TourStep {
  selector: string;
  title: string;
  content: string;
  action?: () => void;
}

export interface AutomatedPolicy {
  id: string;
  condition: string;
  action: string;
  enabled: boolean;
}

export interface PartnerProfile {
  id: string;
  companyName: string;
  ruc: string;
  address: string;
  contactEmail: string;
  // Internationalization & Multi-currency
  currency: 'PEN' | 'USD';
  country: 'PE' | 'US';
  wallets: Wallet[];
  // Security
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  crossDeviceVerified: boolean;
  managedPawnShopIds: string[];
  // Business Setup
  businessName?: string;
  logoUrl?: string;
  missionStatement?: string;
  policyDocumentUrl?: string;
  setupProgress: number; // Percentage 0-100
  automatedPolicies: AutomatedPolicy[];
  specialOffer?: string;
  publicProfileSettings: {
    showDailyRate: boolean;
    showSpecialOffers: boolean;
  };
}