// import Link from "next/link";
// import SiteHeader from "@/components/SiteHeader";
// import SporeBadge from "@/components/SporeBadge";

// const features = [
//   { title: "Fiber payments", body: "Pay ₦3,000 for a 20-minute session. Low-fee payments, always shown in naira." },
//   { title: "Spore DOB verification", body: "Every doctor holds a credential checked by the NaviCare team and recorded on CKB." },
//   { title: "Anonymised marketplace", body: "Sell your reports to vetted researchers without your name attached." },
// ];

// export default function Home() {
//   return (
//     <>
//       <SiteHeader />
//       <section className="bg-forest/5">
//         <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2 md:items-center md:py-20">
//           <div>
//             <h1 className="font-display text-5xl font-medium leading-[1.02] text-forest md:text-7xl">
//               Healthcare, navigated for you.
//             </h1>
//             <p className="mt-5 max-w-md text-lg text-ink/75">
//               Talk to a verified doctor in minutes. Get guided to the right hospital. Own your health records.
//             </p>
//             <div className="mt-8 flex flex-col gap-3 sm:flex-row">
//               <Link href="/doctors" className="rounded-full bg-forest px-7 py-4 text-center font-bold text-white hover:bg-forest-dark">
//                 Talk to a diagnostician
//               </Link>
//               <Link href="/role" className="rounded-full px-7 py-4 text-center font-bold text-forest ring-2 ring-forest">
//                 Join as a doctor
//               </Link>
//             </div>
//             <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/65">
//               <li>Admin-verified doctors</li>
//               <li>Your records stay yours</li>
//               <li>Pay only ₦3,000 a session</li>
//             </ul>
//           </div>

//           <div className="rounded-3xl bg-card p-5 shadow-[0_24px_50px_-24px_rgba(11,47,58,0.45)] ring-1 ring-ink/10" aria-label="Sample dashboard preview">
//             <p className="text-sm text-forest">Preview with sample data</p>
//             <div className="mt-4 flex items-center gap-4">
//               <span className="grid size-16 shrink-0 place-items-center rounded-full bg-mint font-display text-xl font-semibold text-forest">AY</span>
//               <div>
//                 <p className="font-display text-2xl font-medium">Dr. Amina Yusuf</p>
//                 <p className="mb-2 text-sm text-ink/65">Internal Medicine</p>
//                 <SporeBadge />
//               </div>
//             </div>
//             <div className="mt-5 rounded-xl bg-paper p-4 ring-1 ring-ink/10">
//               <p className="text-sm font-semibold">Payment</p>
//               <p className="text-sm text-ink/70">₦3,000 for 20 minutes, paid over Fiber</p>
//             </div>
//             <div className="mt-3 rounded-xl bg-paper p-4 ring-1 ring-ink/10">
//               <p className="text-sm font-semibold">Upcoming consultation</p>
//               <p className="text-sm text-ink/70">Today, 2:00 PM. Session confirmed.</p>
//             </div>
//             <p className="mt-3 rounded-xl bg-paper p-3 text-sm text-ink/70 ring-1 ring-ink/10">
//               Your health data stays private. You control who sees it.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section id="how" className="mx-auto grid max-w-6xl gap-4 px-5 py-14 md:grid-cols-3">
//         {features.map((f) => (
//           <article key={f.title} className="rounded-2xl bg-card p-6 ring-1 ring-ink/10">
//             <h2 className="font-display text-2xl font-medium text-forest">{f.title}</h2>
//             <p className="mt-2 text-ink/75">{f.body}</p>
//           </article>
//         ))}
//       </section>

//       <p id="pricing" className="mx-auto max-w-6xl px-5 pb-10 text-center text-ink/70">
//         One price: ₦3,000 for a 20-minute consultation. If a session ends early you may pay less.
//       </p>
//       <footer className="px-5 pb-8 text-center text-sm text-ink/55">
//         © 2026 NaviCare · Privacy · Terms · Security
//       </footer>
//     </>
//   );
// }