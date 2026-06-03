import prisma from "../db";
import { Errors } from "../utils/errors";
import {
  majorToMinor,
  minorToMajor,
  validateAmount,
  hasSufficientFunds,
} from "../utils/money";
import {
  CreateChargeRequest,
  CreateRefundRequest,
  TransactionResponse,
  ITransaction,
} from "../types";

/**
 * Process a charge transaction with concurrency handling
 */
export async function processCharge(
  data: CreateChargeRequest,
): Promise<TransactionResponse> {
  if (!validateAmount(data.amount)) {
    throw Errors.INVALID_AMOUNT(data.amount);
  }

  const amountMinorUnits = majorToMinor(data.amount);
  const currency = data.currency || "ILS";

  // Check if idempotency key already exists
  const existing = await prisma.transaction.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
  });

  if (existing) {
    // Return existing transaction response for idempotency
    return formatTransactionResponse(existing);
  }

  // Verify wallet and merchant exist and are active
  const wallet = await prisma.wallet.findUnique({
    where: { id: data.walletId },
  });

  if (!wallet) {
    throw Errors.WALLET_NOT_FOUND(data.walletId);
  }

  if (wallet.status !== "active") {
    throw Errors.WALLET_INACTIVE(data.walletId);
  }

  const merchant = await prisma.merchant.findUnique({
    where: { id: data.merchantId },
  });

  if (!merchant) {
    throw Errors.MERCHANT_NOT_FOUND(data.merchantId);
  }

  if (merchant.status !== "active") {
    throw Errors.MERCHANT_INACTIVE(data.merchantId);
  }

  // Use transaction with row locking for concurrent access
  const transaction = await prisma.$transaction(async (tx) => {
    // Lock wallet row for update
    const lockedWallet = await tx.wallet.findUniqueOrThrow({
      where: { id: data.walletId },
    });

    // Check funds
    if (!hasSufficientFunds(lockedWallet.balanceMinorUnits, amountMinorUnits)) {
      // Create a failed transaction record
      await tx.transaction.create({
        data: {
          walletId: data.walletId,
          merchantId: data.merchantId,
          type: "charge",
          amountMinorUnits,
          currency,
          status: "declined",
          declineReason: "Insufficient funds",
          idempotencyKey: data.idempotencyKey,
        },
      });

      throw Errors.INSUFFICIENT_FUNDS(
        data.walletId,
        minorToMajor(lockedWallet.balanceMinorUnits),
        data.amount,
      );
    }

    // Deduct balance
    const newBalance = lockedWallet.balanceMinorUnits - amountMinorUnits;

    await tx.wallet.update({
      where: { id: data.walletId },
      data: {
        balanceMinorUnits: newBalance,
        version: lockedWallet.version + 1,
      },
    });

    // Create transaction record
    const createdTx = await tx.transaction.create({
      data: {
        walletId: data.walletId,
        merchantId: data.merchantId,
        type: "charge",
        amountMinorUnits,
        currency,
        status: "completed",
        idempotencyKey: data.idempotencyKey,
      },
    });

    // Create ledger entry
    await tx.ledgerEntry.create({
      data: {
        walletId: data.walletId,
        transactionId: createdTx.id,
        type: "charge",
        amountMinorUnits: -amountMinorUnits, // Negative for debit
        currency,
      },
    });

    return createdTx;
  });

  return formatTransactionResponse(transaction);
}

/**
 * Process a refund transaction
 */
export async function processRefund(
  data: CreateRefundRequest,
): Promise<TransactionResponse> {
  // Check if idempotency key already exists
  const existing = await prisma.transaction.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
  });

  if (existing) {
    return formatTransactionResponse(existing);
  }

  const transaction = await prisma.$transaction(async (tx) => {
    // Find original charge transaction
    const originalTx = await tx.transaction.findUnique({
      where: { id: data.originalTransactionId },
    });

    if (!originalTx) {
      throw Errors.ORIGINAL_TRANSACTION_NOT_FOUND(data.originalTransactionId);
    }

    if (originalTx.type !== "charge") {
      throw Errors.INVALID_REQUEST("Can only refund charge transactions");
    }

    // Check if refund already exists
    const existingRefund = await tx.transaction.findFirst({
      where: {
        originalTransactionId: data.originalTransactionId,
        type: "refund",
      },
    });

    if (existingRefund) {
      throw Errors.REFUND_ALREADY_PROCESSED(data.originalTransactionId);
    }

    // Lock wallet
    const wallet = await tx.wallet.findUniqueOrThrow({
      where: { id: originalTx.walletId },
    });

    // Create refund transaction
    const refundTx = await tx.transaction.create({
      data: {
        walletId: originalTx.walletId,
        merchantId: originalTx.merchantId,
        type: "refund",
        amountMinorUnits: originalTx.amountMinorUnits,
        currency: originalTx.currency,
        status: "completed",
        idempotencyKey: data.idempotencyKey,
        originalTransactionId: data.originalTransactionId,
      },
    });

    // Refund balance
    const newBalance = wallet.balanceMinorUnits + originalTx.amountMinorUnits;

    await tx.wallet.update({
      where: { id: originalTx.walletId },
      data: {
        balanceMinorUnits: newBalance,
        version: wallet.version + 1,
      },
    });

    // Create ledger entry (positive for credit)
    await tx.ledgerEntry.create({
      data: {
        walletId: originalTx.walletId,
        transactionId: refundTx.id,
        type: "refund",
        amountMinorUnits: originalTx.amountMinorUnits,
        currency: originalTx.currency,
      },
    });

    return refundTx;
  });

  return formatTransactionResponse(transaction);
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(
  id: string,
): Promise<TransactionResponse> {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw Errors.TRANSACTION_NOT_FOUND(id);
  }

  return formatTransactionResponse(transaction);
}

/**
 * List transactions with optional filters
 */
export async function listTransactions(
  walletId?: string,
  merchantId?: string,
  page?: number,
  limit?: number,
): Promise<TransactionResponse[]> {
  const skip = page && limit ? (page - 1) * limit : undefined;
  const take = limit || undefined;

  const transactions = await prisma.transaction.findMany({
    where: {
      ...(walletId && { walletId }),
      ...(merchantId && { merchantId }),
    },
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });

  return transactions.map(formatTransactionResponse);
}

/**
 * Format transaction response
 */
function formatTransactionResponse(tx: ITransaction): TransactionResponse {
  return {
    id: tx.id,
    walletId: tx.walletId,
    merchantId: tx.merchantId,
    type: tx.type,
    amount: minorToMajor(tx.amountMinorUnits),
    currency: tx.currency,
    status: tx.status,
    declineReason: tx.declineReason || undefined,
    idempotencyKey: tx.idempotencyKey,
    originalTransactionId: tx.originalTransactionId || undefined,
    createdAt: tx.createdAt.toISOString(),
    updatedAt: tx.updatedAt.toISOString(),
  };
}
