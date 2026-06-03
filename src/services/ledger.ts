import prisma from "../db";
import { Errors } from "../utils/errors";
import { minorToMajor } from "../utils/money";
import { LedgerEntryResponse, ILedgerEntry } from "../types";

/**
 * Get ledger entries for a wallet
 */
export async function getLedgerEntriesByWallet(
  walletId: string,
  page?: number,
  limit?: number,
): Promise<LedgerEntryResponse[]> {
  // Verify wallet exists
  const wallet = await prisma.wallet.findUnique({
    where: { id: walletId },
  });

  if (!wallet) {
    throw Errors.WALLET_NOT_FOUND(walletId);
  }

  const skip = page && limit ? (page - 1) * limit : undefined;
  const take = limit || undefined;

  const entries = await prisma.ledgerEntry.findMany({
    where: { walletId },
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });

  return entries.map(formatLedgerEntryResponse);
}

/**
 * Get ledger entries for a transaction
 */
export async function getLedgerEntriesByTransaction(
  transactionId: string,
  page?: number,
  limit?: number,
): Promise<LedgerEntryResponse[]> {
  // Verify transaction exists
  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId },
  });

  if (!transaction) {
    throw Errors.TRANSACTION_NOT_FOUND(transactionId);
  }

  const skip = page && limit ? (page - 1) * limit : undefined;
  const take = limit || undefined;

  const entries = await prisma.ledgerEntry.findMany({
    where: { transactionId },
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });

  return entries.map(formatLedgerEntryResponse);
}

/**
 * Format ledger entry response
 */
function formatLedgerEntryResponse(entry: ILedgerEntry): LedgerEntryResponse {
  return {
    id: entry.id,
    walletId: entry.walletId,
    transactionId: entry.transactionId,
    type: entry.type,
    amount: minorToMajor(entry.amountMinorUnits),
    currency: entry.currency,
    createdAt: entry.createdAt.toISOString(),
  };
}
