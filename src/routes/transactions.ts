import { Router, Request, Response } from "express";
import { asyncHandler } from "../utils";
import * as transactionService from "../services/transaction";
import * as ledgerService from "../services/ledger";
import { CreateChargeRequest, CreateRefundRequest } from "../types";

const router = Router();

/**
 * POST /api/transactions/charge
 * Create a charge transaction
 */
router.post(
  "/charge",
  asyncHandler(async (req: Request, res: Response) => {
    const data: CreateChargeRequest = req.body;
    const transaction = await transactionService.processCharge(data);
    res.status(201).json({ data: transaction });
  }),
);

/**
 * POST /api/transactions/refund
 * Create a refund transaction
 */
router.post(
  "/refund",
  asyncHandler(async (req: Request, res: Response) => {
    const data: CreateRefundRequest = req.body;
    const transaction = await transactionService.processRefund(data);
    res.status(201).json({ data: transaction });
  }),
);

/**
 * GET /api/transactions/:id
 * Get transaction by ID
 */
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const transaction = await transactionService.getTransactionById(
      req.params.id,
    );
    res.json({ data: transaction });
  }),
);

/**
 * GET /api/transactions
 * List transactions with optional filters
 */
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const walletId = req.query.wallet_id as string | undefined;
    const merchantId = req.query.merchant_id as string | undefined;
    const page = req.query.page
      ? parseInt(req.query.page as string)
      : undefined;
    const limit = req.query.limit
      ? parseInt(req.query.limit as string)
      : undefined;

    const transactions = await transactionService.listTransactions(
      walletId,
      merchantId,
      page,
      limit,
    );
    res.json({ data: transactions });
  }),
);

/**
 * GET /api/transactions/:id/ledger-entries
 * Get ledger entries for a transaction
 */
router.get(
  "/:id/ledger-entries",
  asyncHandler(async (req: Request, res: Response) => {
    const page = req.query.page
      ? parseInt(req.query.page as string)
      : undefined;
    const limit = req.query.limit
      ? parseInt(req.query.limit as string)
      : undefined;
    const entries = await ledgerService.getLedgerEntriesByTransaction(
      req.params.id,
      page,
      limit,
    );
    res.json({ data: entries });
  }),
);

export default router;
