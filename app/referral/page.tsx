// import DashShell from "@/components/DashShell";
// // import Verified from "@/components/Verified";
// import { patientNav } from "@/lib/nav";
// // import { hospitals } from "@/lib/mockData";

// export default function Referral() {
//   return (
//     <DashShell nav={patientNav} active="/referral" user={{ name: "Chidi Okeke", role: "Patient" }}>
//       <h1 className="font-display text-4xl font-medium text-forest md:text-5xl">Hospitals near you</h1>
//       <p className="mt-1 text-ink/70">Verified hospitals with a Cardiologist, closest first.</p>
//       <div className="mt-5 flex flex-col gap-3 sm:flex-row">
//         <select className="min-h-12 rounded-xl bg-card px-3 ring-1 ring-ink/15" aria-label="Specialty"><option>Specialty: Cardiologist</option></select>
//         <select className="min-h-12 rounded-xl bg-card px-3 ring-1 ring-ink/15" aria-label="Distance"><option>Within 10 km</option><option>Within 25 km</option></select>
//       </div>

//       <div className="mt-5 grid gap-4 lg:grid-cols-2">
//         <ul className="space-y-3">
//           {hospitals.map((h, i) => (
//             <li key={h.id} className={`rounded-2xl p-5 ring-1 ${i === 0 ? "bg-mint ring-forest/30" : "bg-card ring-ink/10"}`}>
//               <div className="flex items-start justify-between gap-2">
//                 <h2 className="font-display text-2xl font-medium">{h.name}</h2><Verified />
//               </div>
//               <p className="text-sm text-ink/70">{h.distance} away · {h.area}</p>
//               <p className="mt-1 text-sm">{h.specialties.join(", ")}</p>
//               <div className="mt-4 flex flex-wrap gap-2">
//                 <button className={`min-h-11 flex-1 rounded-xl px-4 font-bold ${i === 0 ? "bg-forest text-white" : "ring-1 ring-forest/40 text-forest"}`}>Book a visit</button>
//                 {/* Opens directions in Google Maps. No embedded map, so it stays light on 3G. */}
//                 <a target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-xl px-4 font-bold text-forest ring-1 ring-forest/40"
//                   href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.area)}`}>Directions</a>
//               </div>
//             </li>
//           ))}
//         </ul>

//         <section className="h-fit rounded-2xl bg-card p-5 ring-1 ring-ink/10">
//           <h2 className="font-display text-2xl font-medium">Want our team to book it for you?</h2>
//           <p className="mt-1 text-sm text-ink/70">We call the hospital and hold a slot. It costs nothing extra.</p>
//           <label className="mt-4 block text-sm font-semibold">Phone number
//             <input inputMode="tel" placeholder="0803 123 4567" className="mt-1 min-h-12 w-full rounded-xl bg-paper px-4 font-normal ring-1 ring-ink/20" />
//           </label>
//           <label className="mt-3 block text-sm font-semibold">Preferred day
//             <select className="mt-1 min-h-12 w-full rounded-xl bg-paper px-3 font-normal ring-1 ring-ink/20"><option>Tomorrow morning</option><option>Tomorrow afternoon</option><option>This weekend</option></select>
//           </label>
//           <p className="mt-3 text-xs text-ink/55">We share only your first name and phone number with the hospital.</p>
//           <button className="mt-4 min-h-12 w-full rounded-xl bg-forest font-bold text-white">Yes, book for me</button>
//         </section>
//       </div>
//     </DashShell>
//   );
// }