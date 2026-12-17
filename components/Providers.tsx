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
      // JoyID and EVM wallets such as MetaMask are supported. Ignore incomplete
      // wallet entries and signers targeting a different network.
      signerFilter={async (info) => {
        const signer = info?.signer;
        if (!signer || signer.client?.addressPrefix !== testnet.addressPrefix) {
          return false;
        }

        return signer.type === ccc.SignerType.CKB || signer.type === ccc.SignerType.EVM;
      }}
    >
      {children}
    </ccc.Provider>
  );
}
