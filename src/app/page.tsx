import { ConnectButton } from "@/components/ConnectButton";
import { SwapForm } from "@/components/SwapForm";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-panel border border-border p-6 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-bold text-white">Token Swap</h1>
          <ConnectButton />
        </div>
        <SwapForm />
      </div>
      <p className="mt-6 text-muted text-sm">
        Switch to Ethereum mainnet or Sepolia in your wallet to use this app.
      </p>
    </main>
  );
}
