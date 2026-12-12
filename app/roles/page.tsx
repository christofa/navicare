// import Link from "next/link";
// import Logo from "@/components/Logo";

// const roles = [
//   {
//     title: "I am a Patient",
//     sub: "Talk to a doctor, get guided to a hospital, and sell your reports.",
//     points: ["Consult verified doctors", "Find hospitals near you", "Sell anonymised health reports"],
//     cta: "Continue as Patient",
//     href: "/doctors",
//   },
//   {
//     title: "I am a Doctor or Researcher",
//     sub: "Get verified, earn per session, and receive your Spore DOB badge.",
//     points: ["Earn 70% of each session fee", "Get a verified credential", "Receive your Spore DOB badge"],
//     cta: "Continue as Professional",
//     href: "/verify",
//   },
// ];

// export default function Role() {
//   return (
//     <>
//       <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
//         <Logo />
//         <span className="rounded-full bg-card px-4 py-2 text-sm ring-1 ring-ink/15">
//           <span className="mr-2 inline-block size-2 rounded-full bg-green-600" aria-hidden />
//           Wallet connected
//         </span>
//       </header>
//       <main className="mx-auto max-w-5xl px-5 pb-12 pt-6 text-center">
//         <h1 className="font-display text-4xl font-medium text-forest md:text-6xl">Choose your role</h1>
//         <p className="mt-3 text-ink/70">You are connected. Select how you would like to continue.</p>
//         <div className="mt-10 grid gap-5 text-left md:grid-cols-2">
//           {roles.map((r) => (
//             <section key={r.title} className="flex flex-col rounded-3xl bg-card p-6 ring-1 ring-forest/25">
//               <h2 className="font-display text-3xl font-medium text-forest">{r.title}</h2>
//               <p className="mt-2 text-ink/70">{r.sub}</p>
//               <ul className="mt-5 flex-1 space-y-3">
//                 {r.points.map((p) => (
//                   <li key={p} className="flex items-center gap-3">
//                     <span className="grid size-6 place-items-center rounded-full ring-1 ring-forest text-forest" aria-hidden>
//                       <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5l4 4 8-9" /></svg>
//                     </span>
//                     {p}
//                   </li>
//                 ))}
//               </ul>
//               <Link href={r.href} className="mt-6 flex min-h-14 items-center justify-center rounded-2xl bg-forest text-lg font-bold text-white hover:bg-forest-dark">
//                 {r.cta}
//               </Link>
//             </section>
//           ))}
//         </div>
//         <p className="mt-8 text-sm text-ink/55">Your records stay private to you. Secure wallet session.</p>
//       </main>
//     </>
//   );
// }