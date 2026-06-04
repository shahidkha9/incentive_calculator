"use client";
import { useState } from "react";
import {
  ROLE_OPTIONS, CONCUR_UNIT, ZENITH_UNIT, CONCUR_ZERO_PACK, ZENITH_ZERO_PACK,
  getRoleGroup, getValueIncentive, type Role
} from "@/lib/policyData";
import { Calculator, TrendingUp, Package, BarChart3, Info, ChevronDown, ChevronUp } from "lucide-react";

type Tab = "unit" | "zeropack" | "value" | "summary";

interface ProductEntry { qty: number; achieved: boolean }
interface ZeroPackEntry { units: number }

export default function Home() {
  const [role, setRole] = useState<Role>("APO");
  const [activeTab, setActiveTab] = useState<Tab>("unit");
  const [showInfo, setShowInfo] = useState(false);

  // Unit incentive state
  const [concurQty, setConcurQty] = useState<Record<string, ProductEntry>>(
    Object.fromEntries(CONCUR_UNIT.map(p => [p.name, { qty: 0, achieved: false }]))
  );
  const [zenithQty, setZenithQty] = useState<Record<string, ProductEntry>>(
    Object.fromEntries(ZENITH_UNIT.map(p => [p.name, { qty: 0, achieved: false }]))
  );

  // Zero pack state
  const [concurZero, setConcurZero] = useState<Record<string, ZeroPackEntry>>(
    Object.fromEntries(CONCUR_ZERO_PACK.map(p => [p.name, { units: 0 }]))
  );
  const [zenithZero, setZenithZero] = useState<Record<string, ZeroPackEntry>>(
    Object.fromEntries(ZENITH_ZERO_PACK.map(p => [p.name, { units: 0 }]))
  );

  // Value achievement
  const [valueTarget, setValueTarget] = useState<string>("");
  const [valueAchieved, setValueAchieved] = useState<string>("");

  const isAPO = getRoleGroup(role) === "APO_GROUP";

  // --- Calculations ---
  const calcUnitIncentive = () => {
    let total = 0;
    CONCUR_UNIT.forEach(p => {
      const e = concurQty[p.name];
      if (e?.achieved && e.qty > 0) {
        total += e.qty * (isAPO ? p.apo : p.fm);
      }
    });
    ZENITH_UNIT.forEach(p => {
      const e = zenithQty[p.name];
      if (e?.achieved && e.qty > 0) {
        total += e.qty * (isAPO ? p.apo : p.fm);
      }
    });
    return total;
  };

  const calcZeroPackIncentive = () => {
    let total = 0;
    CONCUR_ZERO_PACK.forEach(p => {
      const u = concurZero[p.name]?.units || 0;
      const tier = isAPO ? p.apo : p.fm;
      if (u >= tier.minUnits) total += u * tier.rate;
    });
    ZENITH_ZERO_PACK.forEach(p => {
      const u = zenithZero[p.name]?.units || 0;
      const tier = isAPO ? p.apo : p.fm;
      if (u >= tier.minUnits) total += u * tier.rate;
    });
    return total;
  };

  const calcValueIncentive = () => {
    const t = parseFloat(valueTarget);
    const a = parseFloat(valueAchieved);
    if (!t || !a || t <= 0) return 0;
    const pct = (a / t) * 100;
    return getValueIncentive(role, pct);
  };

  const valuePct = () => {
    const t = parseFloat(valueTarget);
    const a = parseFloat(valueAchieved);
    if (!t || !a || t <= 0) return 0;
    return (a / t) * 100;
  };

  const unitTotal = calcUnitIncentive();
  const zeroTotal = calcZeroPackIncentive();
  const valueTotal = calcValueIncentive();
  const grandTotal = unitTotal + zeroTotal + valueTotal;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "unit", label: "Unit", icon: <Package size={15} /> },
    { id: "zeropack", label: "Zero Pack", icon: <BarChart3 size={15} /> },
    { id: "value", label: "Value", icon: <TrendingUp size={15} /> },
    { id: "summary", label: "Summary", icon: <Calculator size={15} /> },
  ];

  return (
    <div className="min-h-screen bg-grid" style={{ background: "var(--deep)" }}>
      {/* Header */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #051525 0%, #0a2040 50%, #051525 100%)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 60% 80% at 50% -20%, rgba(0,200,150,0.12), transparent)"
        }} />
        <div className="relative px-4 pt-10 pb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
            style={{ background: "rgba(0,200,150,0.12)", border: "1px solid rgba(0,200,150,0.3)", color: "var(--emerald)" }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: "var(--emerald)", animation: "pulse 2s infinite" }} />
            Field Force Incentive Policy 2026
          </div>
          <h1 className="font-display text-2xl font-800 mb-1" style={{ fontFamily: "Syne, sans-serif", fontWeight: 800 }}>
            Le Mendoza
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>Incentive Calculator</p>

          {/* Role Selector */}
          <div className="mt-5 max-w-xs mx-auto">
            <label className="text-xs font-semibold mb-1 block" style={{ color: "var(--emerald)" }}>
              SELECT YOUR ROLE
            </label>
            <select
              className="input-field text-center"
              value={role}
              onChange={e => setRole(e.target.value as Role)}
            >
              {ROLE_OPTIONS.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Grand Total Strip */}
          <div className="mt-5 max-w-xs mx-auto rounded-2xl p-4 card-glow" style={{ background: "var(--card)" }}>
            <p className="text-xs" style={{ color: "var(--muted)" }}>Estimated Total Incentive</p>
            <p className="text-3xl font-display font-800 mt-1" style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, color: "var(--emerald)" }}>
              Rs. {grandTotal.toFixed(2)}
            </p>
            <div className="flex justify-center gap-3 mt-2 text-xs" style={{ color: "var(--muted)" }}>
              <span>Unit: <span style={{ color: "var(--text)" }}>Rs. {unitTotal.toFixed(0)}</span></span>
              <span>·</span>
              <span>ZP: <span style={{ color: "var(--text)" }}>Rs. {zeroTotal.toFixed(0)}</span></span>
              <span>·</span>
              <span>Value: <span style={{ color: "var(--text)" }}>Rs. {valueTotal.toFixed(0)}</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-10 px-4 py-3" style={{ background: "rgba(5,14,26,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)" }}>
        <div className="flex gap-2 max-w-lg mx-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${activeTab === t.id ? "tab-active" : ""}`}
              style={activeTab !== t.id ? { background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted)" } : {}}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-5 max-w-lg mx-auto">

        {/* ===== UNIT INCENTIVE TAB ===== */}
        {activeTab === "unit" && (
          <div className="fade-up space-y-5">
            <InfoBox>
              <strong>Unit Incentive:</strong> Per unit incentive paid on quarterly target achieved products.
              Only mark product as "Achieved" if quarterly target is ≥100%. Value achievement must be ≥90% with +5% growth.
            </InfoBox>

            <ProductGroup
              title="CONCUR GROUP"
              products={CONCUR_UNIT}
              entries={concurQty}
              isAPO={isAPO}
              onChange={(name, field, val) =>
                setConcurQty(prev => ({ ...prev, [name]: { ...prev[name], [field]: val } }))
              }
            />
            <ProductGroup
              title="ZENITH GROUP"
              products={ZENITH_UNIT}
              entries={zenithQty}
              isAPO={isAPO}
              onChange={(name, field, val) =>
                setZenithQty(prev => ({ ...prev, [name]: { ...prev[name], [field]: val } }))
              }
            />

            <div className="result-card">
              <p className="text-sm" style={{ color: "var(--muted)" }}>Unit Incentive Total</p>
              <p className="text-2xl font-display font-700 mt-1" style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "var(--emerald)" }}>
                Rs. {unitTotal.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* ===== ZERO PACK TAB ===== */}
        {activeTab === "zeropack" && (
          <div className="fade-up space-y-5">
            <InfoBox>
              <strong>Zero Pack Incentive:</strong> Paid monthly. You must achieve minimum unit threshold to qualify.
              APO/TPO/TM needs 25+ units; FM/TFM needs 80+ units (Concur). For Zenith injection: APO=5+, FM=20+.
            </InfoBox>

            <SectionCard title="CONCUR GROUP">
              {CONCUR_ZERO_PACK.map(p => {
                const tier = isAPO ? p.apo : p.fm;
                const u = concurZero[p.name]?.units || 0;
                const eligible = u >= tier.minUnits;
                const earned = eligible ? u * tier.rate : 0;
                return (
                  <div key={p.name} className="rounded-xl p-3 mb-3" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: "var(--text)" }}>{p.name}</p>
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <label className="text-xs mb-1 block" style={{ color: "var(--muted)" }}>Units Sold</label>
                        <input type="number" min="0" className="input-field" placeholder="0"
                          value={concurZero[p.name]?.units || ""}
                          onChange={e => setConcurZero(prev => ({ ...prev, [p.name]: { units: parseInt(e.target.value) || 0 } }))}
                        />
                      </div>
                      <div className="text-right pb-2">
                        <p className="text-xs" style={{ color: "var(--muted)" }}>Min: {tier.minUnits} | Rs.{tier.rate}/unit</p>
                        <p className="text-sm font-semibold" style={{ color: eligible ? "var(--emerald)" : "#ef4444" }}>
                          {eligible ? `Rs. ${earned.toFixed(2)}` : `Need ${tier.minUnits - u} more`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </SectionCard>

            <SectionCard title="ZENITH GROUP">
              {ZENITH_ZERO_PACK.map(p => {
                const tier = isAPO ? p.apo : p.fm;
                const u = zenithZero[p.name]?.units || 0;
                const eligible = u >= tier.minUnits;
                const earned = eligible ? u * tier.rate : 0;
                return (
                  <div key={p.name} className="rounded-xl p-3" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: "var(--text)" }}>{p.name}</p>
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <label className="text-xs mb-1 block" style={{ color: "var(--muted)" }}>Units Sold</label>
                        <input type="number" min="0" className="input-field" placeholder="0"
                          value={zenithZero[p.name]?.units || ""}
                          onChange={e => setZenithZero(prev => ({ ...prev, [p.name]: { units: parseInt(e.target.value) || 0 } }))}
                        />
                      </div>
                      <div className="text-right pb-2">
                        <p className="text-xs" style={{ color: "var(--muted)" }}>Min: {tier.minUnits} | Rs.{tier.rate}/unit</p>
                        <p className="text-sm font-semibold" style={{ color: eligible ? "var(--emerald)" : "#ef4444" }}>
                          {eligible ? `Rs. ${earned.toFixed(2)}` : `Need ${tier.minUnits - u} more`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </SectionCard>

            <div className="result-card">
              <p className="text-sm" style={{ color: "var(--muted)" }}>Zero Pack Incentive Total</p>
              <p className="text-2xl font-display font-700 mt-1" style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "var(--emerald)" }}>
                Rs. {zeroTotal.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* ===== VALUE ACHIEVEMENT TAB ===== */}
        {activeTab === "value" && (
          <div className="fade-up space-y-5">
            <InfoBox>
              <strong>Monthly Value Incentive:</strong> Paid on Grand Total Value of both Concur + Zenith group combined.
              APO/TPO/TM: 90-99%=Rs.1000, 100-109%=Rs.1500, 110%+=Rs.2000.
              FM/TFM: 90-99%=Rs.1500, 100-109%=Rs.2000, 110%+=Rs.2500.
            </InfoBox>

            <SectionCard title="VALUE ACHIEVEMENT">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--muted)" }}>MONTHLY TARGET (Rs.)</label>
                  <input type="number" min="0" className="input-field" placeholder="e.g. 500000"
                    value={valueTarget}
                    onChange={e => setValueTarget(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--muted)" }}>ACHIEVED VALUE (Rs.)</label>
                  <input type="number" min="0" className="input-field" placeholder="e.g. 520000"
                    value={valueAchieved}
                    onChange={e => setValueAchieved(e.target.value)}
                  />
                </div>

                {valuePct() > 0 && (
                  <div className="rounded-xl p-4 mt-2" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                    <div className="flex justify-between mb-2">
                      <span className="text-xs" style={{ color: "var(--muted)" }}>Achievement</span>
                      <span className="text-sm font-bold" style={{ color: valuePct() >= 110 ? "#f5b800" : valuePct() >= 100 ? "var(--emerald)" : valuePct() >= 90 ? "#60a5fa" : "#ef4444" }}>
                        {valuePct().toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(valuePct(), 130)}%`,
                          background: valuePct() >= 110 ? "linear-gradient(90deg, var(--emerald), var(--gold))" : "var(--emerald)"
                        }}
                      />
                    </div>
                    <div className="flex justify-between mt-3">
                      {[
                        { label: "90-99%", apo: 1000, fm: 1500 },
                        { label: "100-109%", apo: 1500, fm: 2000 },
                        { label: "110%+", apo: 2000, fm: 2500 },
                      ].map(tier => {
                        const amt = isAPO ? tier.apo : tier.fm;
                        const active = valueTotal === amt && valueTotal > 0;
                        return (
                          <div key={tier.label} className="text-center flex-1 rounded-lg py-2 mx-0.5 transition-all"
                            style={{ background: active ? "rgba(0,200,150,0.15)" : "rgba(0,0,0,0.2)", border: `1px solid ${active ? "rgba(0,200,150,0.4)" : "var(--border)"}` }}>
                            <p className="text-xs" style={{ color: "var(--muted)" }}>{tier.label}</p>
                            <p className="text-sm font-bold" style={{ color: active ? "var(--emerald)" : "var(--text)" }}>
                              Rs. {amt}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>

            <div className="result-card">
              <p className="text-sm" style={{ color: "var(--muted)" }}>Value Incentive</p>
              <p className="text-2xl font-display font-700 mt-1" style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "var(--emerald)" }}>
                Rs. {valueTotal.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* ===== SUMMARY TAB ===== */}
        {activeTab === "summary" && (
          <div className="fade-up space-y-4">
            <SectionCard title="INCENTIVE BREAKDOWN">
              <div className="space-y-3">
                {[
                  { label: "Unit Incentive (Quarterly)", value: unitTotal, desc: "Based on units sold per product" },
                  { label: "Zero Pack Incentive (Monthly)", value: zeroTotal, desc: "Based on minimum unit threshold" },
                  { label: "Value Achievement (Monthly)", value: valueTotal, desc: `${valuePct() > 0 ? valuePct().toFixed(1) + "% achievement" : "Enter value data"}` },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{item.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{item.desc}</p>
                    </div>
                    <p className="text-base font-bold ml-3" style={{ color: item.value > 0 ? "var(--emerald)" : "var(--muted)", whiteSpace: "nowrap" }}>
                      Rs. {item.value.toFixed(0)}
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <div className="rounded-2xl p-5 text-center" style={{ background: "linear-gradient(135deg, rgba(0,200,150,0.12), rgba(0,200,150,0.04))", border: "1px solid rgba(0,200,150,0.3)" }}>
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>TOTAL ESTIMATED INCENTIVE</p>
              <p className="text-4xl font-display" style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, color: "var(--emerald)" }}>
                Rs. {grandTotal.toFixed(2)}
              </p>
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                Role: {ROLE_OPTIONS.find(r => r.value === role)?.label}
              </p>
            </div>

            {/* Conditions Summary */}
            <div>
              <button
                className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold"
                style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted)" }}
                onClick={() => setShowInfo(!showInfo)}
              >
                <span>Policy Conditions</span>
                {showInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {showInfo && (
                <div className="mt-2 p-4 rounded-xl text-xs space-y-2 leading-relaxed"
                  style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                  {[
                    "Minimum 60 days worked in quarter required for eligibility.",
                    "Unit incentive not paid if overall value achievement < 90% with +5% growth over last year.",
                    "Incentive released only for products achieving 100% quarterly target.",
                    "Old Price Stock incentive on old price; New Price Stock on new price.",
                    "Sales returns & expiries adjusted as received per company policy.",
                    "Institutional/tender discounted business excluded from incentive calculation.",
                    "Targets based on January 1, 2026 price list.",
                    "Management can cancel incentive for unethical activities.",
                  ].map((c, i) => (
                    <p key={i} className="flex gap-2">
                      <span style={{ color: "var(--emerald)" }}>{i + 1}.</span> {c}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center py-6 text-xs" style={{ color: "var(--muted)", borderTop: "1px solid var(--border)" }}>
        Le Mendoza Pharmaceutical Pvt. Ltd. · Incentive Policy 2026<br/>
        <span style={{ color: "rgba(107,144,128,0.5)" }}>For official figures contact HR/Management</span>
      </div>
    </div>
  );
}

// ---- Sub Components ----

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 p-3 rounded-xl text-xs leading-relaxed"
      style={{ background: "rgba(0,200,150,0.06)", border: "1px solid rgba(0,200,150,0.2)", color: "var(--muted)" }}>
      <Info size={14} className="mt-0.5 shrink-0" style={{ color: "var(--emerald)" }} />
      <span>{children}</span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-4 card-glow" style={{ background: "var(--card)" }}>
      <p className="text-xs font-display font-700 mb-3 tracking-widest" style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "var(--emerald)" }}>{title}</p>
      {children}
    </div>
  );
}

function ProductGroup({
  title, products, entries, isAPO, onChange
}: {
  title: string;
  products: { name: string; distPrice: number; apo: number; fm: number }[];
  entries: Record<string, { qty: number; achieved: boolean }>;
  isAPO: boolean;
  onChange: (name: string, field: "qty" | "achieved", val: number | boolean) => void;
}) {
  const groupEarned = products.reduce((sum, p) => {
    const e = entries[p.name];
    return sum + (e?.achieved && e.qty > 0 ? e.qty * (isAPO ? p.apo : p.fm) : 0);
  }, 0);

  return (
    <SectionCard title={title}>
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs" style={{ color: "var(--muted)" }}>Rate per unit shown</p>
        <p className="text-sm font-bold" style={{ color: "var(--emerald)" }}>Rs. {groupEarned.toFixed(2)}</p>
      </div>
      <div className="space-y-2">
        {products.map(p => {
          const e = entries[p.name];
          const rate = isAPO ? p.apo : p.fm;
          const earned = e?.achieved && e.qty > 0 ? e.qty * rate : 0;
          return (
            <div key={p.name} className="rounded-xl p-3" style={{ background: "rgba(0,0,0,0.25)", border: `1px solid ${e?.achieved ? "rgba(0,200,150,0.25)" : "var(--border)"}` }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-xs font-semibold leading-tight flex-1" style={{ color: "var(--text)" }}>{p.name}</p>
                <p className="text-xs shrink-0" style={{ color: "var(--muted)" }}>Rs.{rate}/unit</p>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="number" min="0" className="input-field"
                  style={{ maxWidth: 110 }}
                  placeholder="Qty"
                  value={e?.qty || ""}
                  onChange={ev => onChange(p.name, "qty", parseInt(ev.target.value) || 0)}
                />
                <label className="flex items-center gap-1.5 cursor-pointer select-none flex-1">
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all"
                    style={{ background: e?.achieved ? "var(--emerald)" : "rgba(255,255,255,0.06)", border: `2px solid ${e?.achieved ? "var(--emerald)" : "var(--border)"}` }}
                    onClick={() => onChange(p.name, "achieved", !e?.achieved)}
                  >
                    {e?.achieved && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L4 7L9 1" stroke="#000" strokeWidth="1.8" strokeLinecap="round"/></svg>}
                  </div>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>Target hit</span>
                </label>
                {earned > 0 && (
                  <p className="text-xs font-bold shrink-0" style={{ color: "var(--emerald)" }}>Rs.{earned.toFixed(0)}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
