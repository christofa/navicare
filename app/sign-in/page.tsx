// import Link from "next/link";
// import PageHeader from "@/components/PageHeader";

// export default function SignIn() {
//   return (
//     <div className="mx-auto max-w-xl">
//       <PageHeader title="Sign in" />
//       <main className="px-5 pt-12 text-center">
//         <div className="mx-auto grid size-20 place-items-center rounded-full bg-mint text-forest" aria-hidden>
//           <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
//             <path d="M12 11v3c0 2-.5 4-1.5 6M8 12a4 4 0 118 0v2c0 2.5-.4 4.5-1.2 6M5 14v-2a7 7 0 0114 0v1M5 17c.2-1 .3-2 .3-3" />
//           </svg>
//         </div>
//         <h2 className="mt-6 font-display text-3xl font-bold">Sign in to Navicare</h2>
//         <p className="mx-auto mt-3 max-w-xs text-ink/70">
//           No password needed. Use your phone&apos;s fingerprint or Face ID.
//         </p>
//         {/* TODO: replace this link with JoyID sign-in */}
//         <Link
//           href="/chat"
//           className="mt-8 flex min-h-14 w-full items-center justify-center rounded-2xl bg-danfo px-6 text-lg font-bold shadow-[0_6px_0_0_rgba(11,46,38,0.9)] active:translate-y-1 active:shadow-[0_2px_0_0_rgba(11,46,38,0.9)]"
//         >
//           Sign in with fingerprint
//         </Link>
//         <p className="mt-4 text-sm text-ink/55">Your health records stay private to you.</p>
//       </main>
//     </div>
//   );
// }