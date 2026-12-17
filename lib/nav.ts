import type { NavItem } from "@/components/DashShell";

export const patientNav: NavItem[] = [
  { href: "/profile", label: "My reports" },
  { href: "/doctors", label: "Doctors" },
  { href: "/chat", label: "Chat" },
  { href: "/referral", label: "Hospitals" },
  { href: "/sell", label: "Sell a report" },
];
export const doctorNav: NavItem[] = [
  { href: "/diagnostician", label: "Consultations" },
  { href: "/diagnostician/earnings", label: "Earnings" },
  { href: "/verify", label: "Verification" },
];
export const adminNav: NavItem[] = [{ href: "/admin/approvals", label: "Verifications" }];
export const researcherNav: NavItem[] = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/verify", label: "Verification" },
];