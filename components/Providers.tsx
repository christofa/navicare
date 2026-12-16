"use client";
// Wraps the app so CKB and EVM wallets can sign in to the CKB testnet app.
import { ccc } from "@ckb-ccc/connector-react";

const testnet = new ccc.ClientPublicTestnet();

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ccc.Provider
      name="NaviCare"
      defaultClient={testnet}
      clientOptions={[{ name: "CKB Testnet", client: testnet }]}
      // JoyID and MetaMask are both supported. Other ecosystems are not used for CKB sign-in.
      signerFilter={async (info) =>
        info.signer.type === ccc.SignerType.CKB || info.signer.type === ccc.SignerType.EVM
      }
    >
      {children}
    </ccc.Provider>
  );
}
