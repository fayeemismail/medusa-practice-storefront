"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getAuthHeaders } from "./cookies"
import { getRegion } from "./regions"

export const listProducts = async ({
  page = 1,
  limit = 12,
  countryCode,
}: {
  page?: number
  limit?: number
  countryCode: string
}): Promise<{
  products: HttpTypes.StoreProduct[]
  count: number
}> => {

  const region = await getRegion(countryCode)

  if (!region) {
    return {
      products: [],
      count: 0,
    }
  }

  const offset = (page - 1) * limit

  const headers = {
    ...(await getAuthHeaders()),
  }

  const { products, count } = await sdk.client.fetch<{
    products: HttpTypes.StoreProduct[]
    count: number
  }>(
    "/store/products",
    {
      method: "GET",
      query: {
        region_id: region.id,
        limit,
        offset,
        fields:
          "*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+tags",
      },
      headers,
    }
  )

  return {
    products,
    count,
  }
}