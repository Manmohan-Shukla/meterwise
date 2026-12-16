import type { Workload } from "./workload";
import type { OptimizationResult } from "./optimization";

export interface PublicReport {
  id: string;

  workload: Workload;

  result: OptimizationResult;

  createdAt: string;
}

export interface Lead {
  id: string;

  reportId: string;

  email: string;

  companyName?: string;

  role?: string;

  monthlySpendBand?: string;

  priceAlertsOptIn: boolean;

  createdAt: string;
}