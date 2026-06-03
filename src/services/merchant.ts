import prisma from "../db";
import { Errors } from "../utils/errors";
import { CreateMerchantRequest, MerchantResponse, IMerchant } from "../types";

/**
 * Create a new merchant
 */
export async function createMerchant(
  data: CreateMerchantRequest,
): Promise<MerchantResponse> {
  const merchant = await prisma.merchant.create({
    data: {
      name: data.name,
      status: "active",
    },
  });

  return formatMerchantResponse(merchant);
}

/**
 * Get merchant by ID
 */
export async function getMerchantById(id: string): Promise<MerchantResponse> {
  const merchant = await prisma.merchant.findUnique({
    where: { id },
  });

  if (!merchant) {
    throw Errors.MERCHANT_NOT_FOUND(id);
  }

  return formatMerchantResponse(merchant);
}

/**
 * List all merchants with optional pagination
 */
export async function listMerchants(
  page?: number,
  limit?: number,
): Promise<MerchantResponse[]> {
  const skip = page && limit ? (page - 1) * limit : undefined;
  const take = limit || undefined;

  const merchants = await prisma.merchant.findMany({
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });

  return merchants.map(formatMerchantResponse);
}

/**
 * Update merchant status
 */
export async function updateMerchantStatus(
  id: string,
  status: "active" | "inactive",
): Promise<MerchantResponse> {
  const merchant = await prisma.merchant.findUnique({
    where: { id },
  });

  if (!merchant) {
    throw Errors.MERCHANT_NOT_FOUND(id);
  }

  const updated = await prisma.merchant.update({
    where: { id },
    data: { status },
  });

  return formatMerchantResponse(updated);
}

/**
 * Format merchant response
 */
function formatMerchantResponse(merchant: IMerchant): MerchantResponse {
  return {
    id: merchant.id,
    name: merchant.name,
    status: merchant.status,
    createdAt: merchant.createdAt.toISOString(),
    updatedAt: merchant.updatedAt.toISOString(),
  };
}
