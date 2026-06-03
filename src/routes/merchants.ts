import { Router, Request, Response } from "express";
import { asyncHandler } from "../utils";
import * as merchantService from "../services/merchant";
import { CreateMerchantRequest } from "../types";

const router = Router();

/**
 * POST /api/merchants
 * Create a new merchant
 */
router.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const data: CreateMerchantRequest = req.body;
    const merchant = await merchantService.createMerchant(data);
    res.status(201).json({ data: merchant });
  }),
);

/**
 * GET /api/merchants/:id
 * Get merchant by ID
 */
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const merchant = await merchantService.getMerchantById(req.params.id);
    res.json({ data: merchant });
  }),
);

/**
 * GET /api/merchants
 * List merchants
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
    const merchants = await merchantService.listMerchants(page, limit);
    res.json({ data: merchants });
  }),
);

/**
 * PUT /api/merchants/:id/status
 * Update merchant status
 */
router.put(
  "/:id/status",
  asyncHandler(async (req: Request, res: Response) => {
    const { status } = req.body;
    const merchant = await merchantService.updateMerchantStatus(
      req.params.id,
      status,
    );
    res.json({ data: merchant });
  }),
);

export default router;
