// import Logo from "@/components/Logo";

// const steps = ["Wallet connected", "Choose role", "Upload license"];

// function Drop({ title, hint, button }: { title: string; hint: string; button: string }) {
//   return (
//     <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-forest/40 p-6 text-center">
//       <span className="font-semibold">{title}</span>
//       <span className="mt-1 text-sm text-ink/60">{hint}</span>
//       <span className="mt-4 w-full rounded-xl bg-card py-3 font-bold text-forest ring-1 ring-forest/40">{button}</span>
//       <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" />
//     </label>
//   );
// }

// export default function Verify() {
//   return (
//     <>
//       <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Logo /></header>
//       <main className="mx-auto max-w-4xl px-5 pb-12">
//         <div className="rounded-3xl bg-card p-6 shadow-[0_24px_50px_-28px_rgba(11,47,58,0.4)] ring-1 ring-ink/10 md:p-10">
//           <h1 className="text-center font-display text-4xl font-medium text-forest md:text-5xl">Verification</h1>
//           <p className="mt-2 text-center text-ink/70">Complete the steps to verify your credentials.</p>

//           <ol className="mt-8 flex items-start justify-between gap-2">
//             {steps.map((s, i) => (
//               <li key={s} className="flex flex-1 flex-col items-center gap-2 text-center text-sm font-semibold">
//                 <span className={`grid size-11 place-items-center rounded-full font-display text-lg text-white ${i < 2 ? "bg-forest" : "bg-ink ring-4 ring-forest/30"}`}>
//                   {i < 2 ? "✓" : i + 1}
//                 </span>
//                 {s}
//               </li>
//             ))}
//           </ol>

//           <div className="mt-10 grid gap-6 md:grid-cols-2">
//             <div>
//               <h2 className="mb-3 font-display text-2xl font-medium text-forest">Medical license</h2>
//               <Drop title="Upload your license" hint="PDF, JPG or PNG. Max 10MB" button="Browse files" />
//               <label className="mt-5 block text-sm font-semibold">
//                 Specialty
//                 <select className="mt-1 min-h-12 w-full rounded-xl bg-paper px-3 font-normal ring-1 ring-forest/30">
//                   <option>Cardiology</option><option>Internal Medicine</option><option>Neurology</option><option>Pulmonology</option>
//                 </select>
//               </label>
//             </div>
//             <div>
//               <h2 className="mb-3 font-display text-2xl font-medium text-forest">Government ID</h2>
//               <Drop title="Upload a government-issued ID" hint="Passport, driver's license or national ID. Max 10MB" button="Browse files" />
//               <div className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-ink/10">
//                 <p className="font-display text-xl font-medium">What happens next?</p>
//                 <p className="mt-1 text-sm text-ink/70">
//                   The NaviCare team reviews your documents and issues your Spore DOB badge to your wallet.
//                   This usually takes 1 to 2 business days. Only the review team can see your documents.
//                 </p>
//               </div>
//             </div>
//           </div>

//           <div className="mt-8 flex flex-col gap-4 border-t border-ink/10 pt-6 md:flex-row md:items-center">
//             <label className="flex flex-1 items-start gap-3 text-sm">
//               <input type="checkbox" className="mt-0.5 size-5 accent-forest" />
//               I confirm the information and documents I provided are accurate and valid.
//             </label>
//             <button className="min-h-12 rounded-xl px-6 font-bold text-forest ring-1 ring-forest/40">Save as draft</button>
//             <button className="min-h-12 rounded-xl bg-forest px-6 font-bold text-white hover:bg-forest-dark">Submit for verification</button>
//           </div>
//         </div>
//       </main>
//     </>
//   );
// }