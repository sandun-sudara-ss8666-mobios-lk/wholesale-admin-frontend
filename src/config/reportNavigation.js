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

export const sampleReportsPath = "/all-sample-reports";

export function sampleReportPath(path) {
  return `${path}/sample`;
}

export function reportPath({ title }, sample = false) {
  const slug = title
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const path = `/${slug}`;
  return sample ? sampleReportPath(path) : path;
}

export const reportPagePaths = [
  ...new Set(reports.map((report) => reportPath(report))),
];

export function getLegacyReportPath(params) {
  const reportId = params.get("report")?.toUpperCase();
  if (reportId === "SAMPLES") return sampleReportsPath;
  const report = reports.find((item) => item.id === reportId);
  return report ? reportPath(report, params.get("sample") === "1") : null;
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
    icon: ChartLine,
    isTitle: true,
    permission: "is_reports_and_analysis",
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
    icon: FileText,
    isTitle: true,
    permission: "is_reports_and_analysis",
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
