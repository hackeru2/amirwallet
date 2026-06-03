// Domain Types and Interfaces

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    status: number;
    details?: Record<string, unknown>;
  };
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Wallet Types
export interface IWallet {
  id: string;
  employeeId: string;
  currency: string;
  balanceMinorUnits: bigint;
  status: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWalletRequest {
  employeeId: string;
  currency?: string;
  initialBalance?: string; // in major units (e.g., "100.50")
}

export interface WalletResponse {
  id: string;
  employeeId: string;
  currency: string;
  balance: string; // in major units
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Merchant Types
export interface IMerchant {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMerchantRequest {
  name: string;
}

export interface MerchantResponse {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Transaction Types
export type TransactionType = "charge" | "refund";
export type TransactionStatus = "pending" | "completed" | "failed" | "declined";

export interface ITransaction {
  id: string;
  walletId: string;
  merchantId: string;
  type: string;
  amountMinorUnits: bigint;
  currency: string;
  status: string;
  declineReason?: string | null;
  idempotencyKey: string;
  originalTransactionId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateChargeRequest {
  walletId: string;
  merchantId: string;
  amount: string; // in major units
  currency?: string;
  idempotencyKey: string;
}

export interface CreateRefundRequest {
  originalTransactionId: string;
  idempotencyKey: string;
}

export interface TransactionResponse {
  id: string;
  walletId: string;
  merchantId: string;
  type: string;
  amount: string; // in major units
  currency: string;
  status: string;
  declineReason?: string | null;
  idempotencyKey: string;
  originalTransactionId?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Ledger Entry Types
export interface ILedgerEntry {
  id: string;
  walletId: string;
  transactionId: string;
  type: string;
  amountMinorUnits: bigint;
  currency: string;
  createdAt: Date;
}

export interface LedgerEntryResponse {
  id: string;
  walletId: string;
  transactionId: string;
  type: string;
  amount: string; // in major units
  currency: string;
  createdAt: string;
}
