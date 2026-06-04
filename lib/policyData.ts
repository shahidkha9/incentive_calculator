export type Role = "APO" | "TPO" | "TM" | "Sr_APO" | "Sr_TPO" | "FM" | "TFM" | "Sr_FM" | "Sr_TFM";

export const ROLE_GROUPS: Record<string, Role[]> = {
  "APO/TPO/TM/Sr.APO/Sr.TPO (65%)": ["APO", "TPO", "TM", "Sr_APO", "Sr_TPO"],
  "FM/TFM/Sr.FM/Sr.TFM (20%)": ["FM", "TFM", "Sr_FM", "Sr_TFM"],
};

export const ROLE_OPTIONS = [
  { value: "APO", label: "APO (Area Promotion Officer)" },
  { value: "TPO", label: "TPO (Territory Promotion Officer)" },
  { value: "TM", label: "TM (Territory Manager)" },
  { value: "Sr_APO", label: "Sr. APO" },
  { value: "Sr_TPO", label: "Sr. TPO" },
  { value: "FM", label: "FM (Field Manager)" },
  { value: "TFM", label: "TFM (Territory Field Manager)" },
  { value: "Sr_FM", label: "Sr. FM" },
  { value: "Sr_TFM", label: "Sr. TFM" },
];

export function getRoleGroup(role: Role): "APO_GROUP" | "FM_GROUP" {
  return ["APO", "TPO", "TM", "Sr_APO", "Sr_TPO"].includes(role) ? "APO_GROUP" : "FM_GROUP";
}

// CONCUR GROUP - Unit Incentive (per unit sold)
export const CONCUR_UNIT = [
  { name: "CAMOPLEX LYSINE SYRUP 120ML", distPrice: 141.53, apo: 2.76, fm: 0.85 },
  { name: "CIPROCAM TABLET 250MG", distPrice: 147.54, apo: 2.54, fm: 0.78 },
  { name: "CIPROCAM TABLET 500MG", distPrice: 244.00, apo: 4.18, fm: 1.29 },
  { name: "ESSOCAM CAPSULE 20MG", distPrice: 177.69, apo: 3.29, fm: 1.01 },
  { name: "ESSOCAM CAPSULE 40MG", distPrice: 295.65, apo: 4.66, fm: 1.43 },
  { name: "LEPLEX SUSPENSION 120ML", distPrice: 197.37, apo: 3.85, fm: 1.18 },
  { name: "MECOCAM INJECTION 500MCG", distPrice: 406.98, apo: 6.72, fm: 2.07 },
  { name: "MECOCAM TABLET 20s", distPrice: 164.25, apo: 2.99, fm: 0.92 },
  { name: "SIROLINE SYRUP 120ML", distPrice: 118.58, apo: 1.49, fm: 0.46 },
];

// ZENITH GROUP - Unit Incentive
export const ZENITH_UNIT = [
  { name: "AZOCAM CAPSULE 250MG", distPrice: 384.23, apo: 7.49, fm: 2.31 },
  { name: "AZOCAM DRY SUSP. 15ML", distPrice: 226.42, apo: 4.42, fm: 1.36 },
  { name: "AZOCAM – DS TABLET 500MG", distPrice: 312.10, apo: 6.09, fm: 1.87 },
  { name: "CAMOZYME SYRUP 120ML", distPrice: 136.17, apo: 2.66, fm: 0.82 },
  { name: "HEPTOCAM CAPSULE 35's", distPrice: 263.47, apo: 5.14, fm: 1.58 },
  { name: "HEPTOCAM SYRUP 120ML", distPrice: 195.08, apo: 3.80, fm: 1.17 },
  { name: "INFA BALM 20GM", distPrice: 103.28, apo: 2.01, fm: 0.62 },
  { name: "TRANSCAM DS CAPSULES", distPrice: 432.23, apo: 8.43, fm: 2.59 },
  { name: "VITA – 6 TABLETS", distPrice: 67.84, apo: 1.32, fm: 0.41 },
];

// ZERO PACK INCENTIVE - Monthly Basis
export const CONCUR_ZERO_PACK = [
  {
    name: "KILCAM TABLET 250MG",
    distPrice: 339.68,
    apo: { minUnits: 25, rate: 6.62 },
    fm: { minUnits: 80, rate: 2.04 },
  },
  {
    name: "DG CAM SYRUP",
    distPrice: 227.54,
    apo: { minUnits: 25, rate: 2.98 },
    fm: { minUnits: 80, rate: 0.92 },
  },
];

export const ZENITH_ZERO_PACK = [
  {
    name: "TRANSCAM – DS INJECTION",
    distPrice: 825.14,
    apo: { minUnits: 5, rate: 16.09 },
    fm: { minUnits: 20, rate: 4.95 },
  },
];

// Monthly Value Achievement Incentive (Rs.)
export const VALUE_INCENTIVE = {
  apo: { range1: 1000, range2: 1500, range3: 2000 }, // 90-99%, 100-109%, 110%+
  fm:  { range1: 1500, range2: 2000, range3: 2500 },
};

export function getValueIncentive(role: Role, achievementPct: number): number {
  const group = getRoleGroup(role);
  const tiers = group === "APO_GROUP" ? VALUE_INCENTIVE.apo : VALUE_INCENTIVE.fm;
  if (achievementPct >= 110) return tiers.range3;
  if (achievementPct >= 100) return tiers.range2;
  if (achievementPct >= 90) return tiers.range1;
  return 0;
}
