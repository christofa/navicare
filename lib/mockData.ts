// Made-up data for the UI. Replaced by real database queries later.
export const hospitals = [
  { id: "h1", name: "Harbour Point Hospital", area: "Ikeja, Lagos", distance: "2.4 km", specialties: ["Cardiologist", "Orthopaedic surgeon"] },
  { id: "h2", name: "Yaba Central Clinic", area: "Yaba, Lagos", distance: "6.1 km", specialties: ["Cardiologist", "Neurologist", "Ophthalmologist"] },
];

export const records = [
  { id: "r1", kind: "Recommendation", title: "Cardiologist", note: "Guidance for chest tightness on stairs. Referred to Harbour Point Hospital, Ikeja.", by: "Dr. Amina Bello", date: "10 Dec 2026" },
  { id: "r2", kind: "Uploaded report", title: "ECG and lipid panel", note: "Resting ECG and cholesterol summary.", by: "You", date: "18 Nov 2026" },
  { id: "r3", kind: "Recommendation", title: "Dermatologist", note: "Guidance for recurring skin rash. Referred to Surulere Care Clinic.", by: "Dr. Tunde Adeyemi", date: "04 Oct 2026" },
];

export const listings = [
  { id: "l1", title: "ECG and lipid panel", category: "Cardiology", status: "Sold", price: 4500, note: "Bought by Researcher #12" },
  { id: "l2", title: "Skin biopsy summary", category: "Dermatology", status: "Live", price: 3500, note: "Listed 2 days ago" },
  { id: "l3", title: "Eye pressure scan", category: "Ophthalmology", status: "Under review", price: 4000, note: "Checking for personal details" },
];
