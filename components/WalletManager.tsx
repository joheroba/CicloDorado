import React, { useState } from 'react';
import type { Wallet, WalletAsset, UserConfig } from '../types';
import { WalletIcon, CheckCircleIcon, QrCodeIcon, ClipboardDocumentIcon, ArrowUpRightIcon, ArrowDownLeftIcon } from './IconComponents';

interface WalletManagerProps {
    userConfig: UserConfig;
    onUserConfigUpdate: (update: Partial<UserConfig>) => void;
}

const TransactionModal: React.FC<{
    asset: WalletAsset;
    type: 'deposit' | 'withdraw';
    onClose: () => void;
    onConfirm: (amount: number) => void;
}> = ({ asset, type, onClose, onConfirm }) => {
    const [amount, setAmount] = useState('');
    const [copied, setCopied] = useState(false);

    const isCrypto = ['USDT', 'BTC'].includes(asset.symbol);
    const title = type === 'deposit' ? 'Depositar' : 'Retirar';
    const address = asset.symbol === 'BTC' ? 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' : '0x1234...abcd';
    const inputClasses = "mt-1 block w-full bg-gray-700/50 border-gray-600 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 text-gray-200 placeholder-gray-500";


    const handleCopy = () => {
        navigator.clipboard.writeText(address);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleConfirmClick = () => {
        const numericAmount = parseFloat(amount);
        if (!isNaN(numericAmount) && numericAmount > 0) {
            onConfirm(numericAmount);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-medium leading-6 text-white">{title} {asset.name}</h3>
                <div className="mt-4">
                    {isCrypto ? (
                        <div className="text-center bg-gray-900/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-400 mb-3">
                                {type === 'deposit' 
                                    ? `Envía ${asset.symbol} a la siguiente dirección:`
                                    : `Ingresa la dirección de destino para retirar ${asset.symbol}:`}
                            </p>
                            <div className="my-4 p-2 bg-white inline-block rounded-lg">
                                <QrCodeIcon className="w-24 h-24 text-black" />
                            </div>
                             <div className="flex items-center justify-center bg-gray-700 p-2 rounded-md">
                                <input 
                                    type="text" 
                                    readOnly={type === 'deposit'}
                                    value={address} 
                                    className="w-full bg-transparent text-gray-300 text-xs font-mono border-none focus:ring-0" 
                                />
                                <button onClick={handleCopy} className="ml-2 p-1 text-gray-400 hover:text-white">
                                    {copied ? <CheckCircleIcon className="w-5 h-5 text-green-400" /> : <ClipboardDocumentIcon className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-900/50 p-4 rounded-lg text-sm text-gray-300">
                           <p>Para depósitos en {asset.symbol}, por favor transfiera a:</p>
                           <ul className="mt-2 space-y-1">
                               <li><strong>Banco:</strong> Banco de Crédito del Perú</li>
                               <li><strong>Cuenta:</strong> 191-98765432-1-00</li>
                               <li><strong>CCI:</strong> 002191009876543210099</li>
                               <li><strong>Titular:</strong> Ciclo Dorado S.A.C.</li>
                           </ul>
                           <p className="mt-3 text-xs text-gray-500">Una vez realizada, ingrese el monto para registrarlo.</p>
                        </div>
                    )}
                    <div className="mt-4">
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-300">
                           Monto a {type === 'deposit' ? 'depositar' : 'retirar'}
                        </label>
                        <input
                            type="number"
                            id="amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className={inputClasses}
                            placeholder="0.00"
                        />
                    </div>
                </div>
                <div className="mt-6 sm:flex sm:flex-row-reverse">
                    <button
                        type="button"
                        onClick={handleConfirmClick}
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-gray-500"
                        disabled={!amount || parseFloat(amount) <= 0}
                    >
                        Confirmar
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-500 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-white hover:bg-gray-600 sm:mt-0 sm:w-auto sm:text-sm"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};


const WalletManager: React.FC<WalletManagerProps> = ({ userConfig, onUserConfigUpdate }) => {
    const { wallets } = userConfig;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAssetForTx, setSelectedAssetForTx] = useState<WalletAsset | null>(null);
    const [txType, setTxType] = useState<'deposit' | 'withdraw' | null>(null);
    const [successMessage, setSuccessMessage] = useState('');

    const openModal = (asset: WalletAsset, type: 'deposit' | 'withdraw') => {
        setSelectedAssetForTx(asset);
        setTxType(type);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedAssetForTx(null);
        setTxType(null);
    };
    
    const handleConfirmTransaction = (amount: number) => {
        if (!selectedAssetForTx || !txType) return;

        const updatedWallets = wallets.map(wallet => ({
            ...wallet,
            assets: wallet.assets.map(asset => {
                if (asset.id === selectedAssetForTx.id) {
                    const newBalance = txType === 'deposit'
                        ? asset.balance + amount
                        : asset.balance - amount;
                    
                    if (newBalance < 0) {
                        alert("Fondos insuficientes.");
                        return asset;
                    }
                    return { ...asset, balance: newBalance };
                }
                return asset;
            })
        }));

        onUserConfigUpdate({ wallets: updatedWallets });
        setSuccessMessage(`¡${txType === 'deposit' ? 'Depósito' : 'Retiro'} de ${amount} ${selectedAssetForTx.symbol} registrado exitosamente!`);
        closeModal();
        setTimeout(() => setSuccessMessage(''), 4000);
    };


    const formatBalance = (symbol: string, balance: number) => {
        if (['PEN', 'USD'].includes(symbol)) {
            return balance.toLocaleString('es-PE', { style: 'currency', currency: symbol, minimumFractionDigits: 2 });
        }
        if (symbol === 'BTC') {
            return `${balance.toFixed(8)} BTC`;
        }
        return `${balance.toFixed(2)} ${symbol}`;
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-2xl space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center">
                    <WalletIcon className="w-8 h-8 mr-3 text-amber-400" />
                    Billetera Digital
                </h2>
                <p className="text-gray-400 mt-1">
                    Gestiona tus fondos, realiza depósitos y retiros en múltiples monedas.
                </p>
                 {successMessage && (
                    <div className="mt-4 p-3 bg-green-900/50 border border-green-500/50 rounded-lg text-sm text-green-300 flex items-center">
                       <CheckCircleIcon className="w-5 h-5 mr-2" /> {successMessage}
                    </div>
                 )}
            </div>

            {/* Wallets List */}
            <div className="space-y-6">
                {wallets.map(wallet => (
                    <div key={wallet.id} className="bg-gray-900/50 p-5 rounded-lg">
                        <h3 className="text-lg font-semibold text-amber-300 mb-4">{wallet.name}</h3>
                        
                        <div className="divide-y divide-gray-700">
                            {wallet.assets.map(asset => (
                                <div key={asset.id} className="py-3 flex flex-col sm:flex-row sm:justify-between sm:items-center">
                                    <div className="mb-3 sm:mb-0">
                                        <p className="font-medium text-white">{asset.name}</p>
                                        <p className="text-xs text-gray-500">{asset.symbol}</p>
                                    </div>
                                    <div className="flex items-center justify-between w-full sm:w-auto">
                                        <p className="font-mono text-lg text-gray-200">
                                            {formatBalance(asset.symbol, asset.balance)}
                                        </p>
                                        <div className="flex space-x-2 ml-4">
                                            <button onClick={() => openModal(asset, 'deposit')} className="p-2 bg-green-600/20 hover:bg-green-600/40 text-green-400 rounded-full" title="Depositar"><ArrowDownLeftIcon className="w-4 h-4" /></button>
                                            <button onClick={() => openModal(asset, 'withdraw')} className="p-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-full" title="Retirar"><ArrowUpRightIcon className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            
            {isModalOpen && selectedAssetForTx && txType && (
                <TransactionModal
                    asset={selectedAssetForTx}
                    type={txType}
                    onClose={closeModal}
                    onConfirm={handleConfirmTransaction}
                />
            )}
        </div>
    );
};

export default WalletManager;