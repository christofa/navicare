"use client";
// Wraps the whole app so every page can use the wallet. Testnet only, JoyID only.
import { ccc } from "@ckb-ccc/connector-react";

const testnet = new ccc.ClientPublicTestnet();

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ccc.Provider
      name="NaviCare"
      defaultClient={testnet}
      clientOptions={[{ name: "CKB Testnet", client: testnet }]}
      // Show only the JoyID wallet (fingerprint / Face ID), not the long list of other wallets.
      signerFilter={async (info, wallet) =>
        wallet.name.toLowerCase().includes("joyid") && info.signer.type === ccc.SignerType.CKB
      }
    >
      {children}
    </ccc.Provider>
  );
}