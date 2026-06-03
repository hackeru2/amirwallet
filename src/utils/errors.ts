// Custom error class for API errors
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Error factory functions
export const Errors = {
  INSUFFICIENT_FUNDS: (
    walletId: string,
    available: string,
    requested: string,
  ) =>
    new ApiError(
      "insufficient_funds",
      "Wallet does not have enough available balance",
      409,
      {
        wallet_id: walletId,
        available_balance: available,
        requested_amount: requested,
      },
    ),

  WALLET_NOT_FOUND: (walletId: string) =>
    new ApiError("wallet_not_found", "Wallet not found", 404, {
      wallet_id: walletId,
    }),

  WALLET_INACTIVE: (walletId: string) =>
    new ApiError(
      "wallet_inactive",
      "Wallet is inactive and cannot perform transactions",
      409,
      { wallet_id: walletId },
    ),

  MERCHANT_NOT_FOUND: (merchantId: string) =>
    new ApiError("merchant_not_found", "Merchant not found", 404, {
      merchant_id: merchantId,
    }),

  MERCHANT_INACTIVE: (merchantId: string) =>
    new ApiError(
      "merchant_inactive",
      "Merchant is inactive and cannot create transactions",
      409,
      { merchant_id: merchantId },
    ),

  TRANSACTION_NOT_FOUND: (transactionId: string) =>
    new ApiError("transaction_not_found", "Transaction not found", 404, {
      transaction_id: transactionId,
    }),

  IDEMPOTENCY_KEY_CONFLICT: (idempotencyKey: string) =>
    new ApiError(
      "idempotency_key_conflict",
      "A transaction with this idempotency key already exists",
      409,
      { idempotency_key: idempotencyKey },
    ),

  INVALID_AMOUNT: (amount: string) =>
    new ApiError("invalid_amount", "Amount must be a positive number", 400, {
      amount,
    }),

  INVALID_CURRENCY: (currency: string) =>
    new ApiError("invalid_currency", "Invalid currency code", 400, {
      currency,
    }),

  INVALID_REQUEST: (message: string, details?: Record<string, unknown>) =>
    new ApiError("invalid_request", message, 400, details),

  INTERNAL_ERROR: (message: string = "Internal server error") =>
    new ApiError("internal_error", message, 500),

  ORIGINAL_TRANSACTION_NOT_FOUND: (transactionId: string) =>
    new ApiError(
      "original_transaction_not_found",
      "Original transaction for refund not found",
      404,
      { transaction_id: transactionId },
    ),

  REFUND_ALREADY_PROCESSED: (originalTransactionId: string) =>
    new ApiError(
      "refund_already_processed",
      "Refund for this transaction has already been processed",
      409,
      { original_transaction_id: originalTransactionId },
    ),
};
