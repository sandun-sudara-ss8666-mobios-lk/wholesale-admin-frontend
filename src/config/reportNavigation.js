import {
  Box,
  ChartLine,
  CircleCheckBig,
  Clock,
  DollarSign,
  FileText,
  RefreshCw,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import { reports } from "../pages/Reports/reportDefinitions.json";

const paths = {
  inventory: "/stock-reports",
  profit: "/sales-reports",
  sales: "/sales-reports",
  courier: "/transactions-reports",
  audit: "/transactions-reports",
  financial: "/transactions-reports",
  settlement: "/transactions-reports",
  payout: "/transactions-reports",
};

const icons = {
  overview: ChartLine,
  performance: Users,
  inventory: Box,
  dispatch: Truck,
  courier: DollarSign,
  profit: ChartLine,
  audit: FileText,
  confirmation: Clock,
  customers: Users,
  orders: ShoppingBag,
  sales: DollarSign,
  financial: DollarSign,
  settlement: FileText,
  payout: CircleCheckBig,
  returns: RefreshCw,
};

export const reportSelectionParam = "report";
export const sampleReportSelection = "samples";
export const sampleReportsPath = "/order-reports?report=samples";

export function reportPath({ id, type }, sample = false) {
  const search = new URLSearchParams({ [reportSelectionParam]: id });
  if (sample) search.set("sample", "1");
  return `${paths[type] ?? "/order-reports"}?${search}`;
}

export function reportRole(user) {
  if (!user || user.property?.is_reports_and_analysis === "N") return null;
  if (user.role === "admin" && user.roleType === "admin") return "main";
  if (
    user.role === "vendor" &&
    ["vendor", "sub-vendor"].includes(user.roleType)
  )
    return "drop";
  return null;
}

export const reportMenuItems = [
  {
    id: "reports-analysis-title",
    title: "REPORTS & ANALYSIS",
    isTitle: true,
    reportMenu: true,
    children: reports.map((report) => ({
      id: report.id,
      title: report.title,
      icon: icons[report.type],
      path: reportPath(report),
      reportMenu: true,
      reportRole: report.role,
    })),
  },
  {
    id: "report-resources-title",
    title: "REPORT RESOURCES",
    isTitle: true,
    reportMenu: true,
    children: [
      {
        id: "sample-report-catalogue",
        title: "All Sample Reports",
        icon: FileText,
        path: sampleReportsPath,
        reportMenu: true,
      },
    ],
  },
];
