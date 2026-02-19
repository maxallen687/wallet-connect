# Web3 Token Swap App

A simple Web3 application to connect a wallet, set token swap parameters, and simulate or execute swaps (Uniswap V2 on Ethereum).

## Features

- **Wallet connection** via wagmi (MetaMask, WalletConnect-compatible wallets)
- **Token swap parameters**: from/to token selection, amount input
- **Simulate swap**: read-only `getAmountsOut` call to show expected output
- **Execute swap**: send `swapExactTokensForTokens` transaction (requires balance and router approval)
- **Optional API**: `GET /api/tokens` returns supported token list

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Web3**: wagmi v2, viem
- **Chain**: Ethereum mainnet (and Sepolia in config)

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use a browser with an injected wallet (e.g. MetaMask) and switch to Ethereum mainnet or Sepolia.

## API

- `GET /api/tokens` — Returns `{ tokens: [{ symbol, address }] }` for supported tokens.

## Notes

- **Simulate** uses Uniswap V2 Router `getAmountsOut` (no gas, no state change).
- **Execute** sends a real transaction; ensure you have the token balance and have approved the Uniswap V2 Router to spend your tokens.
