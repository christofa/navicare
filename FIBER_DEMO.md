# Fiber payment demo

NaviCare has two payment modes. `mock` is for the hosted click-through. `live` uses the two local Fiber testnet nodes for the recorded demo.

## Local recording setup

Keep the platform and patient Fiber nodes running. Put these server-only values in the project `.env.local`:

```dotenv
FIBER_MODE=live
FIBER_PLATFORM_RPC_URL=http://127.0.0.1:8227/
FIBER_PATIENT_RPC_URL=http://127.0.0.1:8237/
FIBER_CHAT_AMOUNT_SHANNONS=100000000
FIBER_MARKETPLACE_AMOUNT_SHANNONS=100000000
```

Each configured amount is in shannons (100,000,000 shannons = 1 CKB). These are testnet demo amounts and are separate from the app's naira prices; they do not represent an exchange rate.

The live demo uses the local patient node to submit the payment and the local platform node to create invoices and receive payments. It is a controlled two-node demo, not a production wallet payment flow.

After adding the Prisma fields, sync the configured Turso database and regenerate Prisma Client:

```powershell
 bun run db:sync-turso-schema
bun run db:generate
```

The Prisma CLI schema engine does not accept this remote `libsql://` URL for `db push`; the sync script uses the project's libSQL client to apply the additive changes instead.

Restart Next.js after changing environment variables. The chat starts only after the Fiber payment reaches `Success`; ending a chat sends any due refund back over Fiber. Marketplace purchases are recorded after payment success.

## Hosted site

Set `FIBER_MODE=mock` on the hosted site. Do not expose the local RPC endpoints publicly or commit `.env.local`. The interface labels mock payments as simulated.
