import prisma from "../db";
import { Errors } from "../utils/errors";
import { majorToMinor, minorToMajor, validateCurrency } from "../utils/money";
import { CreateWalletRequest, WalletResponse, IWallet } from "../types";

/**
 * Create a new wallet
 */
export async function createWallet(
  data: CreateWalletRequest,
): Promise<WalletResponse> {
  const currency = data.currency || "ILS";

  if (!validateCurrency(currency)) {
    throw Errors.INVALID_CURRENCY(currency);
  }

  const balanceMinorUnits = data.initialBalance
    ? majorToMinor(data.initialBalance)
    : 0n;

  const wallet = await prisma.wallet.create({
    data: {
      employeeId: data.employeeId,
      currency,
      balanceMinorUnits,
      status: "active",
    },
  });

  return formatWalletResponse(wallet);
}

/**
 * Get wallet by ID with balance
 */
export async function getWalletById(id: string): Promise<WalletResponse> {
  const wallet = await prisma.wallet.findUnique({
    where: { id },
  });

  if (!wallet) {
    throw Errors.WALLET_NOT_FOUND(id);
  }

  return formatWalletResponse(wallet);
}

/**
 * List all wallets with optional pagination
 */
export async function listWallets(
  page?: number,
  limit?: number,
): Promise<WalletResponse[]> {
  const skip = page && limit ? (page - 1) * limit : undefined;
  const take = limit || undefined;

  const wallets = await prisma.wallet.findMany({
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });

  return wallets.map(formatWalletResponse);
}

/**
 * Update wallet status
 */
export async function updateWalletStatus(
  id: string,
  status: "active" | "inactive",
): Promise<WalletResponse> {
  const wallet = await prisma.wallet.findUnique({
    where: { id },
  });

  if (!wallet) {
    throw Errors.WALLET_NOT_FOUND(id);
  }

  const updated = await prisma.wallet.update({
    where: { id },
    data: { status },
  });

  return formatWalletResponse(updated);
}

/**
 * Get wallet with locking (for concurrent transactions)
 * Uses SELECT ... FOR UPDATE to lock the row
 */
export async function getWalletForUpdate(id: string): Promise<IWallet> {
  const wallet = await prisma.$queryRaw<IWallet[]>`
    SELECT * FROM "Wallet" WHERE "id" = ${id} FOR UPDATE
  `;

  if (!wallet || wallet.length === 0) {
    throw Errors.WALLET_NOT_FOUND(id);
  }

  return wallet[0];
}

/**
 * Update wallet balance with version check (optimistic locking)
 */
export async function updateWalletBalance(
  id: string,
  newBalanceMinorUnits: bigint,
  currentVersion: number,
): Promise<IWallet> {
  const updated = await prisma.wallet.updateMany({
    where: {
      id,
      version: currentVersion,
    },
    data: {
      balanceMinorUnits: newBalanceMinorUnits,
      version: currentVersion + 1,
    },
  });

  if (updated.count === 0) {
    // Version mismatch - retry logic should be implemented by caller
    throw new Error(
      "Wallet version mismatch - concurrent modification detected",
    );
  }

  const wallet = await prisma.wallet.findUnique({
    where: { id },
  });

  if (!wallet) {
    throw Errors.WALLET_NOT_FOUND(id);
  }

  return wallet;
}

/**
 * Format wallet response
 */
function formatWalletResponse(wallet: IWallet): WalletResponse {
  return {
    id: wallet.id,
    employeeId: wallet.employeeId,
    currency: wallet.currency,
    balance: minorToMajor(wallet.balanceMinorUnits),
    status: wallet.status,
    createdAt: wallet.createdAt.toISOString(),
    updatedAt: wallet.updatedAt.toISOString(),
  };
}
