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

export function reportPath({ title }) {
  const slug = title
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `/${slug}`;
}

export const reportPagePaths = [...new Set(reports.map(reportPath))];

export function getLegacyReportPath(params) {
  const reportId = params.get("report")?.toUpperCase();
  const report = reports.find((item) => item.id === reportId);
  return report ? reportPath(report) : null;
}

export function reportRole(user) {
  if (!user || user.property?.is_reports_and_analysis === "N") return null;
  if (user.role === "admin" && user.roleType === "admin") return "main";
  if (user.role === "vendor" && user.roleType === "vendor") return "drop";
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
    children: reports.filter((report) => report.id !== "DROPSHIPPER_PRODUCT_REPORT").map((report) => ({
      id: report.id,
      title: report.title,
      icon: icons[report.type],
      path: reportPath(report),
      reportMenu: true,
      reportRole: report.role,
    })),
  },
];
