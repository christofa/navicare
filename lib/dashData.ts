// Made-up sample data for the dashboards. Real data comes from the database later.
export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const earningsRows = [
  { date: "10 Dec", id: "NV-2048", outcome: "Full session", share: 2100, status: "Pending" },
  { date: "10 Dec", id: "NV-2047", outcome: "Part session", share: 1050, status: "Pending" },
  { date: "09 Dec", id: "NV-2041", outcome: "Full session", share: 2100, status: "Paid" },
  { date: "08 Dec", id: "NV-2033", outcome: "Full session", share: 2100, status: "Paid" },
  { date: "07 Dec", id: "NV-2029", outcome: "Part session", share: 1050, status: "Paid" },
];
export const weekCounts: [string, number][] = [["Mon", 1], ["Tue", 1], ["Wed", 1], ["Thu", 2], ["Fri", 0], ["Sat", 0], ["Sun", 0]];

export const applicants = [
  { id: "a1", name: "Dr. Ngozi Okafor", initials: "NO", role: "Diagnostician", wallet: "ckt1q…8f2d", detail: "Oncology", licence: "MD-LG-784921", expires: "12 Jan 2027", submitted: "2 days ago" },
  { id: "a2", name: "Dr. Tunde Bello", initials: "TB", role: "Diagnostician", wallet: "ckt1q…41ac", detail: "Cardiology", licence: "MD-AB-551203", expires: "30 Jun 2027", submitted: "3 days ago" },
  { id: "a3", name: "Aisha Danjuma", initials: "AD", role: "Researcher", wallet: "ckt1q…77e0", detail: "Northern Health Research Lab", licence: "Ethics ref: ERC-2026-114", expires: "31 Dec 2027", submitted: "5 days ago" },
];

export const myReports = [
  { id: "r1", title: "Comprehensive blood panel", date: "22 Nov 2026", status: "Reviewed" },
  { id: "r2", title: "ECG and lipid panel", date: "18 Nov 2026", status: "Listed" },
  { id: "r3", title: "Eye pressure scan", date: "02 Nov 2026", status: "Under review" },
];
export const consultations = [
  { id: "NV-2048", doctor: "Dr. Amina Yusuf", note: "Cardiologist recommended", date: "10 Dec 2026" },
  { id: "NV-1990", doctor: "Dr. Chioma Eze", note: "Pulmonologist recommended", date: "21 Nov 2026" },
];

export const categories = ["All", "Cardiovascular", "Metabolic", "Neurology", "Oncology", "Immunology", "Respiratory"];
export const marketReports = [
  { n: 8472, cat: "Cardiovascular", title: "Cardiovascular risk profile", desc: "Lipid panel, blood pressure trends and risk score summary.", hash: "9f3e…7a1b", updated: "2 days ago", price: 42500, ckb: 1250 },
  { n: 9314, cat: "Metabolic", title: "Metabolic panel", desc: "Glucose, HbA1c and insulin markers, pseudonymised.", hash: "a2c1…5b9f", updated: "4 days ago", price: 33320, ckb: 980 },
  { n: 6620, cat: "Neurology", title: "Neurology insights", desc: "Cognitive assessment summaries for a research cohort.", hash: "6d4b…3c8e", updated: "1 week ago", price: 57120, ckb: 1680 },
  { n: 2041, cat: "Oncology", title: "Oncology biomarkers", desc: "Tumour marker panel and tracking over time, anonymised.", hash: "e8f2…1d4c", updated: "5 days ago", price: 71400, ckb: 2100 },
  { n: 5189, cat: "Immunology", title: "Immunology screen", desc: "Immune response markers from a controlled study.", hash: "3b7a…9e6d", updated: "6 days ago", price: 48280, ckb: 1420 },
  { n: 7743, cat: "Respiratory", title: "Respiratory panel", desc: "Lung function metrics and inflammation markers.", hash: "5c9d…2f7a", updated: "1 week ago", price: 39100, ckb: 1150 },
];
