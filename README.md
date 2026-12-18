# NaviCare

**Healthcare, navigated for you.** NaviCare helps patients in Nigeria find the right specialist, pay for a short consultation over the **Fiber Network**, and earn from their own health data, with every report encrypted before it leaves the phone.

> Built for the Fiber Network hackathon. **Testnet only. Synthetic data only. No real money and no real medical advice.**

| | |
|---|---|
| Live demo | navicare-taupe.vercel.app |
| Demo video |(https://youtu.be/cGPmRtFVLtM?si=dq3sPnO20V38CrDy) |
| Repository | https://github.com/christofa/navicare/edit/master/README.md  |

---

## Table of contents

1. [The problem](#the-problem)
2. [The solution](#the-solution)
3. [How CKB and Fiber are used](#how-ckb-and-fiber-are-used)
4. [Features](#features)
5. [How it works](#how-it-works)
6. [Fee rules](#fee-rules)
7. [Privacy and security](#privacy-and-security)
8. [Tech stack](#tech-stack)
9. [Project structure](#project-structure)
10. [Getting started](#getting-started)
11. [Running the Fiber nodes](#running-the-fiber-nodes)
12. [Trying the demo](#trying-the-demo)
13. [Testing](#testing)
14. [Known limitations](#known-limitations)
15. [Roadmap](#roadmap)

---

## The problem

In Nigeria, getting the right medical help is often confusing and expensive:

- People see the **wrong doctor** (for example a general doctor for a heart problem) and lose time and money.
- Hospitals are **overcrowded** because patients arrive without knowing who they need.
- Medical history is **hard to carry** from one hospital to another.
- People **delay care** because they do not know what a visit will cost.
- Health data has real value to researchers, but patients **never share in it** and have no safe way to control it.

The shortage is not only of doctors. It is also a **navigation and trust** problem.

## The solution

NaviCare is a three-sided platform:

- **Patients** chat for 20 minutes with a verified diagnostician for a fixed **₦3,000**. The doctor recommends which specialist to see, and NaviCare points the patient to a nearby hospital.
- **Doctors (diagnosticians)** are verified by the NaviCare team, answer patients, and keep **70%** of each consultation fee.
- **Researchers** are vetted by the NaviCare team and can buy **anonymised** reports that patients choose to sell.

Payments run on the **Fiber Network** over **CKB testnet**, so small payments settle quickly and cheaply, and refunds are real payments back to the patient.

## How CKB and Fiber are used

| Technology | Where it is used |
|---|---|
| **Fiber Network** | The consultation fee is paid over Fiber from a demo patient node to the platform node. When the fee rules call for a refund, a second Fiber payment goes back to the patient. Marketplace purchases are also paid over Fiber. Payment references are stored with each consultation. |
| **CKB wallets (JoyID and MetaMask, through CCC)** | Sign-in. The wallet is the account: no email and no password. The wallet signs a one-time message and the server verifies the signature. |

The Fiber nodes are operated by the team on CKB testnet. Fiber-connected actions are shown in the demo video, which may go beyond what the public hosted interface can do.

## Features

- **Wallet sign-in** with signature proof, cookie sessions and locked pages.
- **Doctor search** from the database, by name or specialty.
- **Paid consultation chat** with a 20-minute timer, automatic refund rules and a 70/30 split.
- **Doctor inbox** for incoming consultations.
- **Encrypted medical reports:** files are encrypted in the browser and the key stays with the patient.
- **Marketplace:** patients can list anonymised reports and researchers can buy them over Fiber.
- Some secondary screens (doctor earnings, admin verification, hospital referral) are demo-level and may use sample data.

## How it works

```
 Patient browser                  NaviCare server (Next.js)              Data and chain
 ---------------                  -------------------------              --------------
 JoyID / MetaMask  --signs-->     /api/auth/nonce, /verify  ---------->  Turso (SQLite) via Prisma
 Chat screen       --polls-->     /api/consultations/*      ---------->  Consultation, ChatMessage
 Encrypts reports  --ciphertext-> /api/reports              ---------->  Report (encrypted bytes only)
                                  payment layer             ---------->  Fiber node (platform) <--channel--> Fiber node (demo patient)
                                                                          CKB testnet
```

**Consultation flow**

1. The patient signs in, opens `/doctors`, searches and starts a chat.
2. The server reserves the ₦3,000 fee through the payment layer (a Fiber payment).
3. Patient and doctor chat. The doctor's **first reply** is recorded.
4. Either side ends the session, or it ends automatically after 20 minutes.
5. The fee rules decide the charge. Any refund is paid back over Fiber. The doctor's 70% share is recorded.

**Report flow**

1. In the browser, a SHA-256 fingerprint of the file is made, then the file is encrypted with AES-256-GCM using a fresh random key.
2. Only the **encrypted bytes** and the fingerprint are sent to the server. The key stays in the patient's browser (a "Download my key" button lets them back it up).
3. If the patient sets a price, the report waits for an admin to check its description, then appears in the marketplace.

## Fee rules

All money is stored as whole **kobo** (₦1 = 100 kobo). The rules live in one pure function, `lib/settlement.ts`, used by the payment step, the chat screen and the earnings page, so the numbers can never disagree.

| Situation | Patient pays | Doctor gets (70%) | NaviCare gets (30%) |
|---|---|---|---|
| Doctor never replied | ₦0 | ₦0 | ₦0 |
| Patient ends before 6 minutes (after a reply) | ₦1,500 | ₦1,050 | ₦450 |
| Patient ends after 6 minutes | ₦3,000 | ₦2,100 | ₦900 |
| Doctor or system ends before 6 minutes | ₦0 | ₦0 | ₦0 |
| Doctor or system ends after 6 minutes | ₦1,500 | ₦1,050 | ₦450 |
| Full 20 minutes (or timeout) | ₦3,000 | ₦2,100 | ₦900 |

Marketplace sales are split between the patient who owns the report and NaviCare.

## Privacy and security

- **Wallet sign-in, no passwords.** The server issues a random one-time message (valid 5 minutes, usable once). The wallet signs it and the server verifies the signature. Replays and tampered messages are rejected.
- **First key owns the address.** A different key cannot take over a wallet address that is already registered.
- **Sessions.** A random 256-bit token is stored in the database and in an `httpOnly`, `sameSite=lax` cookie (`secure` in production), valid for 7 days. Logging out deletes the session.
- **Locked pages.** Every page inside `app/(protected)` is checked on the server. API routes check the session themselves.
- **Reports are encrypted in the browser.** The server and database only hold ciphertext, and list endpoints never return it.
- **People only see their own data.** Consultation routes allow only the patient and the doctor of that session. Report lists are filtered by the signed-in user.
- **No double charging.** Ending a session first claims it, so only one request can settle the money.
- **Input checks.** Every API route validates input with `zod`. Uploads are limited to 2 MB.
- **Marketplace anonymity.** Researchers see only a category, a short description (reviewed for personal details), a fingerprint and a price.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | Turso (libSQL) with Prisma 7 and the libSQL adapter |
| Wallets | `@ckb-ccc/connector-react` (browser) and `@ckb-ccc/core` (server verification) |
| Payments | Fiber Network (`fnn` nodes) on CKB testnet |
| Validation | `zod` |
| Tooling | Bun |

## Project structure

```
navicare/
├── app/
│   ├── (protected)/          # every page here needs a signed-in user
│   │   ├── doctors/          # search and choose a doctor
│   │   ├── chat/             # live consultation (patient and doctor)
│   │   ├── diagnostician/    # doctor inbox and earnings
│   │   ├── profile/          # encrypted reports
│   │   └── marketplace/      # browse and buy reports
│   ├── api/
│   │   ├── auth/             # nonce, verify, session, logout
│   │   ├── consultations/    # start, read, message, end
│   │   └── reports/          # list and add encrypted reports
│   ├── signin/               # wallet connect page
│   └── page.tsx              # landing page
├── components/               # WalletActionButton, ConsultationChat, ReportsPanel ...
├── lib/
│   ├── auth.ts               # sessions and requireUser()
│   ├── wallet-auth.ts        # login message and signature check
│   ├── wallet-login.ts       # browser-side sign-in steps
│   ├── settlement.ts         # the fee rules (single source of truth)
│   ├── payments.ts           # payment layer
│   ├── consultation.ts       # shared consultation helpers
│   ├── crypto.ts             # browser-side fingerprint and encryption
│   └── prisma.ts             # database connection
├── prisma/
│   ├── schema.prisma
│   └── migrations/           # hand-written SQL, sent to Turso by a script
├── scripts/
│   ├── push-to-turso.ts      # sends migrations to Turso
│   ├── seed-doctors.ts       # sample doctors
│   └── link-doctor.ts        # link a demo doctor to a real wallet
└── generated/prisma/         # generated Prisma client
```

## Getting started

### Prerequisites

- [Bun](https://bun.sh)
- A free [Turso](https://turso.tech) database (URL and auth token)
- A wallet: [JoyID](https://joy.id) or MetaMask
- For Fiber payments: two local Fiber testnet nodes (see below)

### Install

```bash
git clone [ADD REPO LINK]
cd navicare
bun install
```

### Environment variables

Create a `.env` file in the project root (never commit it). Names only:

```
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your-token

# Fiber nodes: the RPC addresses of your local platform and patient nodes
FIBER_MODE=live
FIBER_RPC_PLATFORM=http://127.0.0.1:8227
FIBER_RPC_PATIENT=http://127.0.0.1:8237
```

### Database

Prisma's command line cannot reach Turso, so tables come from hand-written SQL migrations in `prisma/migrations`, sent by a script:

```bash
bun scripts/push-to-turso.ts     # sends only migrations not sent before
bunx prisma generate             # builds the Prisma client
bun scripts/seed-doctors.ts      # adds four sample doctors
```

To change the schema: edit `prisma/schema.prisma`, add a new `prisma/migrations/000N_name/migration.sql`, then run the three commands again. Do not run `prisma migrate dev` or `prisma db push` in this project.

### Run

```bash
bun dev
```

Open http://localhost:3000.

## Running the Fiber nodes

Fiber payments need two local Fiber testnet nodes with an open channel: the **platform** node (receives fees, pays refunds) and a **demo patient** node.

1. Run two `fnn` nodes in separate folders, each with its own key, RPC port and peer-to-peer port (Linux, macOS, or WSL2 on Windows). The install script is in the [Fiber repository](https://github.com/nervosnetwork/fiber).
2. Fund both node addresses from the CKB testnet faucet.
3. Connect the peers, open a channel from the patient node to the platform node, and wait until it is **Ready**.
4. Prove it by hand: create an invoice on the platform node and pay it from the patient node.
5. Put the two RPC addresses in `.env` and restart the app.

## Trying the demo

1. **Patient:** open `/signin`, connect a wallet and approve the signature. Open `/doctors`, search "cardio" and start a chat.
2. **Doctor:** a demo doctor needs a real wallet. Sign in once with a second wallet (another browser profile), find its address in the `User` table, then run `bun scripts/link-doctor.ts d2 <wallet address>`. That wallet now sees the patient in `/diagnostician` and can reply.
3. **End the session** from either side and read the charge, refund and doctor share.
4. **Reports:** in `/profile` upload a small PDF or image. It is encrypted in your browser. Add a price to offer it on the marketplace.

## Testing

During development these were checked with automated scripts:

- The fee rules in `lib/settlement.ts` for every case in the table above.
- The sign-in flow against the real routes: genuine login, tampered message, replayed signature, wrong key for an address, and logout.
- The consultation API: starting and resuming a session, strangers blocked, ending twice never charges twice, and the 20-minute timeout.
- The reports API: signed-out requests refused, size limit, one user cannot see another's reports, and the encrypted file never appears in lists.
- The browser encryption round trip (encrypt, then decrypt back to the original).
- The chat screen in a simulated browser: start once, send, end, receipt, cost warnings, doctor view and error display.

Run the checks yourself:

```bash
bunx tsc --noEmit
bunx eslint .
```

## Known limitations

This is a hackathon MVP:

- **Testnet and synthetic data only.** NaviCare gives guidance and routing, not diagnosis.
- **Fiber runs on nodes operated by the team.** The demo patient pays from a pre-funded node (a hosted-hub model), not from the user's own wallet. The public hosted interface cannot reach the team's local nodes, so Fiber-connected actions are shown in the demo video.
- **Credentials are issued by the NaviCare admin,** not by a medical authority, and government ID documents are not collected. A recognised body would issue credentials on mainnet.
- **Report keys live in the browser.** If a patient loses the key the report cannot be recovered. The "Download my key" button is the backup. Delivering decryption keys to buyers safely is part of the roadmap.
- **Wallet sign-in proves control of a key,** and the first key to sign for an address owns it. A second device with a different key is treated as a different identity.
- **Compliance.** Nigerian data protection law (NDPA 2023) review and legal advice are needed before any real launch.

## Roadmap

- Doctor payouts over Fiber on a schedule
- Spore credentials issued by a recognised medical authority
- Safe release of decryption keys to buyers at purchase
- Hospital partnerships with live appointment slots
- Low-bandwidth mode, WhatsApp and SMS reminders, Pidgin copy
- Stablecoin pricing so naira prices do not move with the CKB price

## Acknowledgements

Built with [Fiber Network](https://github.com/nervosnetwork/fiber), [CKB](https://www.nervos.org), [CCC](https://github.com/ckb-devrel/ccc), [JoyID](https://joy.id), [Turso](https://turso.tech) and [Prisma](https://www.prisma.io).

## License

[ADD LICENSE, for example MIT]
