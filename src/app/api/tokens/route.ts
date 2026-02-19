import { NextResponse } from "next/server";
import { TOKEN_LIST } from "@/contracts/uniswap";

/**
 * GET /api/tokens
 * Returns supported token data for the swap UI.
 */
export async function GET() {
  const tokens = TOKEN_LIST.map((t) => ({
    symbol: t.symbol,
    address: t.address,
  }));
  return NextResponse.json({ tokens });
}
