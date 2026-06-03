import { Router, Request, Response } from "express";
import { asyncHandler } from "../utils";
import * as walletService from "../services/wallet";
import * as ledgerService from "../services/ledger";
import { CreateWalletRequest } from "../types";

const router = Router();

/**
 * POST /api/wallets
 * Create a new wallet
 */
router.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const data: CreateWalletRequest = req.body;
    const wallet = await walletService.createWallet(data);
    res.status(201).json({ data: wallet });
  }),
);

/**
 * GET /api/wallets/:id
 * Get wallet by ID with balance
 */
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const wallet = await walletService.getWalletById(req.params.id);
    res.json({ data: wallet });
  }),
);

/**
 * GET /api/wallets
 * List wallets
 */
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const page = req.query.page
      ? parseInt(req.query.page as string)
      : undefined;
    const limit = req.query.limit
      ? parseInt(req.query.limit as string)
      : undefined;
    const wallets = await walletService.listWallets(page, limit);
    res.json({ data: wallets });
  }),
);

/**
 * PUT /api/wallets/:id/status
 * Update wallet status
 */
router.put(
  "/:id/status",
  asyncHandler(async (req: Request, res: Response) => {
    const { status } = req.body;
    const wallet = await walletService.updateWalletStatus(
      req.params.id,
      status,
    );
    res.json({ data: wallet });
  }),
);

/**
 * GET /api/wallets/:id/ledger-entries
 * Get ledger entries for a wallet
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
    const entries = await ledgerService.getLedgerEntriesByWallet(
      req.params.id,
      page,
      limit,
    );
    res.json({ data: entries });
  }),
);

export default router;
