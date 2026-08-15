export type SimPlanRegion = "ASIA" | "EUROPE" | "AMERICAS" | "GLOBAL";

export type SimPlan = {
  id: string;
  country: string;
  countryCode?: string;
  flag: string;
  region: SimPlanRegion;
  title: string;
  dataAmount?: string;
  dataAmountGb: number;
  validityDays: number;
  networkSpeed?: string;
  carriers: string[];
  priceVnd: number;
  originalPriceVnd: number;
  features: string[];
  coverageDetails?: string;
  isBestSeller: boolean;
  rating: number;
  reviewsCount: number;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type SimPlanDraft = Omit<SimPlan, "createdById" | "createdByName" | "createdAt" | "updatedAt">;
