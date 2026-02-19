"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { useState, useRef, useEffect } from "react";

export function ConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-muted text-sm font-mono truncate max-w-[180px]">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
        <button
          type="button"
          onClick={() => disconnect()}
          className="px-4 py-2 rounded-lg bg-panel border border-border hover:border-accent text-sm font-medium transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  const available = connectors.filter((c) => c.type !== "injected" || c.name !== "Injected");

  if (available.length === 1) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={() => connect({ connector: available[0] })}
          disabled={isPending}
          className="px-5 py-2.5 rounded-lg bg-accent text-surface font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {isPending ? "Connecting…" : "Connect Wallet"}
        </button>
        {error && (
          <p className="text-red-400 text-xs max-w-[220px] text-right">
            {error.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        className="px-5 py-2.5 rounded-lg bg-accent text-surface font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {isPending ? "Connecting…" : "Connect Wallet"}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-panel border border-border shadow-2xl z-50 overflow-hidden">
          {available.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">
              No wallet detected.
              <br />
              Install MetaMask or another browser wallet.
            </p>
          ) : (
            available.map((connector) => (
              <button
                key={connector.uid}
                type="button"
                onClick={() => {
                  setOpen(false);
                  connect({ connector });
                }}
                className="w-full px-4 py-3 text-left text-sm hover:bg-surface transition-colors flex items-center gap-2"
              >
                {connector.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={connector.icon}
                    alt=""
                    className="w-5 h-5 rounded"
                  />
                )}
                {connector.name}
              </button>
            ))
          )}
        </div>
      )}

      {error && (
        <p className="absolute right-0 mt-1 text-red-400 text-xs max-w-[220px] text-right">
          {error.message}
        </p>
      )}
    </div>
  );
}
