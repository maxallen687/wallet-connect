"use client";

import { useState, useCallback } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import {
  UNISWAP_V2_ROUTER_ADDRESS,
  uniswapV2RouterAbi,
  TOKEN_LIST,
} from "@/contracts/uniswap";

export function SwapForm() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [fromToken, setFromToken] = useState(TOKEN_LIST[0].address);
  const [toToken, setToToken] = useState(TOKEN_LIST[1].address);
  const [amountIn, setAmountIn] = useState("");
  const [simulateResult, setSimulateResult] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"simulate" | "execute" | null>(null);

  const fromSymbol = TOKEN_LIST.find((t) => t.address === fromToken)?.symbol ?? "?";
  const toSymbol = TOKEN_LIST.find((t) => t.address === toToken)?.symbol ?? "?";

  const handleSimulate = useCallback(async () => {
    if (!publicClient || !amountIn || Number(amountIn) <= 0) {
      setError("Enter a valid amount and ensure chain is connected.");
      return;
    }
    setError(null);
    setSimulateResult(null);
    setLoading("simulate");
    try {
      const amountInWei = parseUnits(amountIn, 18);
      const path = [fromToken as `0x${string}`, toToken as `0x${string}`];
      const amounts = await publicClient.readContract({
        address: UNISWAP_V2_ROUTER_ADDRESS,
        abi: uniswapV2RouterAbi,
        functionName: "getAmountsOut",
        args: [amountInWei, path],
      });
      const amountOut = amounts[amounts.length - 1];
      setSimulateResult(
        `${formatUnits(amountOut, 18)} ${toSymbol} (estimated)`
      );
    } catch (e) {
      const message = e instanceof Error ? e.message : "Simulation failed";
      setError(message);
      setSimulateResult(null);
    } finally {
      setLoading(null);
    }
  }, [publicClient, amountIn, fromToken, toToken, toSymbol]);

  const handleExecute = useCallback(async () => {
    if (!walletClient || !address || !amountIn || Number(amountIn) <= 0) {
      setError("Connect wallet and enter a valid amount.");
      return;
    }
    setError(null);
    setTxHash(null);
    setLoading("execute");
    try {
      const amountInWei = parseUnits(amountIn, 18);
      const path = [fromToken as `0x${string}`, toToken as `0x${string}`];
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 20); // 20 min
      const amountOutMin = 0n; // In production use simulated amount with slippage

      const hash = await walletClient.writeContract({
        address: UNISWAP_V2_ROUTER_ADDRESS,
        abi: uniswapV2RouterAbi,
        functionName: "swapExactTokensForTokens",
        args: [amountInWei, amountOutMin, path, address, deadline],
      });
      setTxHash(hash);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Transaction failed";
      setError(message);
      setTxHash(null);
    } finally {
      setLoading(null);
    }
  }, [walletClient, address, amountIn, fromToken, toToken]);

  const disabled = !address;
  const amountValid = amountIn && Number(amountIn) > 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <label className="block text-sm font-medium text-muted">
          From token
        </label>
        <select
          value={fromToken}
          onChange={(e) => setFromToken(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-panel border border-border focus:border-accent outline-none"
        >
          {TOKEN_LIST.map((t) => (
            <option key={t.address} value={t.address}>
              {t.symbol}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4">
        <label className="block text-sm font-medium text-muted">
          To token
        </label>
        <select
          value={toToken}
          onChange={(e) => setToToken(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-panel border border-border focus:border-accent outline-none"
        >
          {TOKEN_LIST.map((t) => (
            <option key={t.address} value={t.address}>
              {t.symbol}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4">
        <label className="block text-sm font-medium text-muted">
          Amount ({fromSymbol})
        </label>
        <input
          type="text"
          inputMode="decimal"
          placeholder="0.0"
          value={amountIn}
          onChange={(e) => setAmountIn(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-panel border border-border focus:border-accent outline-none font-mono"
        />
      </div>

      {simulateResult && (
        <div className="px-4 py-3 rounded-lg bg-panel border border-border text-success text-sm">
          Simulated output: {simulateResult}
        </div>
      )}
      {txHash && (
        <div className="px-4 py-3 rounded-lg bg-panel border border-border text-accent text-sm break-all">
          Tx: {txHash}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSimulate}
          disabled={disabled || !amountValid || loading !== null}
          className="flex-1 py-3 rounded-lg border border-border font-medium hover:border-accent hover:bg-panel disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          {loading === "simulate" ? "Simulating…" : "Simulate swap"}
        </button>
        <button
          type="button"
          onClick={handleExecute}
          disabled={disabled || !amountValid || loading !== null}
          className="flex-1 py-3 rounded-lg bg-accent text-surface font-semibold hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none transition-opacity"
        >
          {loading === "execute" ? "Confirm in wallet…" : "Execute swap"}
        </button>
      </div>
      <p className="text-muted text-xs">
        Uses Uniswap V2 on Ethereum mainnet. Execute requires token approval and balance.
      </p>
    </div>
  );
}
