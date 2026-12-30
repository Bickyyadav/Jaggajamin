"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn, formatNprPrice } from "@/lib/format";
import { ArrowRightIcon } from "@/components/icons/Icons";

export type CalculatorTab = "affordability" | "buy-vs-rent" | "cost-of-living";

interface CalculatorsViewProps {
  initialTab?: CalculatorTab;
}

const TABS: Array<{ id: CalculatorTab; label: string; subtitle: string }> = [
  {
    id: "affordability",
    label: "Check Affordability",
    subtitle: "Estimate your max home budget & monthly EMI",
  },
  {
    id: "buy-vs-rent",
    label: "Buy vs Rent",
    subtitle: "Compare long-term owning vs renting costs",
  },
  {
    id: "cost-of-living",
    label: "Cost of Living",
    subtitle: "Plan your monthly household budget in Nepal",
  },
];

const CITY_PRESETS: Record<
  string,
  { housing: number; utilities: number; groceries: number; transport: number }
> = {
  Kathmandu: { housing: 35000, utilities: 5500, groceries: 22000, transport: 7000 },
  Lalitpur: { housing: 32000, utilities: 5000, groceries: 20000, transport: 6500 },
  Pokhara: { housing: 26000, utilities: 4500, groceries: 18000, transport: 5500 },
  Bhaktapur: { housing: 24000, utilities: 4500, groceries: 17000, transport: 5500 },
  Chitwan: { housing: 20000, utilities: 4000, groceries: 15000, transport: 4500 },
};

function calculateMonthlyEmi(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const n = years * 12;
  const r = annualRate / 12 / 100;
  if (r <= 0) return principal / n;
  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

function calculateMaxPrincipal(monthlyEmi: number, annualRate: number, years: number): number {
  if (monthlyEmi <= 0 || years <= 0) return 0;
  const n = years * 12;
  const r = annualRate / 12 / 100;
  if (r <= 0) return monthlyEmi * n;
  const factor = Math.pow(1 + r, n);
  return (monthlyEmi * (factor - 1)) / (r * factor);
}

export function CalculatorsView({ initialTab = "affordability" }: CalculatorsViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CalculatorTab>(initialTab);

  // 1. Check Affordability state
  const [monthlyIncome, setMonthlyIncome] = useState(200000);
  const [existingEmi, setExistingEmi] = useState(15000);
  const [downPayment, setDownPayment] = useState(5000000);
  const [interestRate, setInterestRate] = useState(10.5);
  const [loanTenureYears, setLoanTenureYears] = useState(15);

  // 2. Buy vs Rent state
  const [propertyPrice, setPropertyPrice] = useState(25000000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [buyInterestRate, setBuyInterestRate] = useState(10.5);
  const [monthlyRent, setMonthlyRent] = useState(45000);
  const [stayYears, setStayYears] = useState(7);
  const [annualRentGrowth, setAnnualRentGrowth] = useState(5);

  // 3. Cost of Living state
  const [selectedCity, setSelectedCity] = useState("Kathmandu");
  const [colHousing, setColHousing] = useState(CITY_PRESETS.Kathmandu.housing);
  const [colUtilities, setColUtilities] = useState(CITY_PRESETS.Kathmandu.utilities);
  const [colGroceries, setColGroceries] = useState(CITY_PRESETS.Kathmandu.groceries);
  const [colTransport, setColTransport] = useState(CITY_PRESETS.Kathmandu.transport);
  const [colOther, setColOther] = useState(8000);

  const handleTabChange = (tab: CalculatorTab) => {
    setActiveTab(tab);
    router.replace(`/calculators?tab=${tab}`, { scroll: false });
  };

  // Affordability calculations (safe 45% DTI cap in Nepal banking)
  const maxAllowedEmi = Math.max(0, monthlyIncome * 0.45 - existingEmi);
  const maxLoanAmount = calculateMaxPrincipal(maxAllowedEmi, interestRate, loanTenureYears);
  const maxPropertyBudget = Math.round(maxLoanAmount + downPayment);

  // Buy vs Rent calculations
  const buyDownPayment = propertyPrice * (downPaymentPercent / 100);
  const buyLoanPrincipal = Math.max(0, propertyPrice - buyDownPayment);
  const buyMonthlyEmi = calculateMonthlyEmi(buyLoanPrincipal, buyInterestRate, 15);
  const totalBuyCashOut =
    buyDownPayment + buyMonthlyEmi * stayYears * 12 + propertyPrice * 0.005 * stayYears;
  const estimatedAppreciatedValue = propertyPrice * Math.pow(1.05, stayYears);
  const rMonth = buyInterestRate / 12 / 100;
  const totalMonths = 15 * 12;
  const elapsedMonths = Math.min(totalMonths, stayYears * 12);
  const remainingLoan =
    rMonth > 0 && buyLoanPrincipal > 0
      ? buyLoanPrincipal *
        ((Math.pow(1 + rMonth, totalMonths) - Math.pow(1 + rMonth, elapsedMonths)) /
          (Math.pow(1 + rMonth, totalMonths) - 1))
      : Math.max(0, buyLoanPrincipal * (1 - elapsedMonths / totalMonths));
  const netBuyCost = Math.round(totalBuyCashOut - (estimatedAppreciatedValue - remainingLoan));

  let totalRentCost = 0;
  for (let y = 0; y < stayYears; y++) {
    totalRentCost += monthlyRent * 12 * Math.pow(1 + annualRentGrowth / 100, y);
  }
  totalRentCost = Math.round(totalRentCost);
  const buyingWins = netBuyCost <= totalRentCost;

  // Cost of Living calculations
  const totalMonthlyLiving = colHousing + colUtilities + colGroceries + colTransport + colOther;

  return (
    <div className="min-h-screen bg-[#F7F6F2] py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#E7E6E2] pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[10.5px] font-bold tracking-[0.12em] text-amber-800 uppercase">
            Nepal Real Estate Tools
          </span>
          <h1 className="font-display mt-2.5 text-2xl font-bold tracking-[-0.03em] text-[#18181B] sm:text-3xl">
            Property &amp; Budget Calculators
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Plan your home purchase, compare renting vs buying, or estimate monthly expenses in NPR.
          </p>

          {/* Tabs */}
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-left transition-all",
                    active
                      ? "border-[#1D352B] bg-[#1D352B] text-white shadow-sm"
                      : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#1D352B]/40 hover:bg-[#FDFCF9]"
                  )}
                >
                  <p className="text-sm font-bold">{tab.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-[11.5px]",
                      active ? "text-emerald-100" : "text-[#71717A]"
                    )}
                  >
                    {tab.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Check Affordability */}
        {activeTab === "affordability" ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-[#E7E6E2] bg-white p-5 shadow-2xs lg:col-span-7">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#18181B]">
                  <label htmlFor="calc-income">Monthly Household Income (NPR)</label>
                  <span className="font-mono text-[#047857]">
                    {formatNprPrice(monthlyIncome)}
                  </span>
                </div>
                <input
                  id="calc-income"
                  type="range"
                  min={50000}
                  max={1500000}
                  step={10000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1D352B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#18181B]">
                  <label htmlFor="calc-debt">Existing Monthly Loans / EMIs (NPR)</label>
                  <span className="font-mono text-[#52525B]">
                    {formatNprPrice(existingEmi)}
                  </span>
                </div>
                <input
                  id="calc-debt"
                  type="range"
                  min={0}
                  max={300000}
                  step={5000}
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1D352B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#18181B]">
                  <label htmlFor="calc-down">Down Payment Saved (NPR)</label>
                  <span className="font-mono text-[#047857]">
                    {formatNprPrice(downPayment)}
                  </span>
                </div>
                <input
                  id="calc-down"
                  type="range"
                  min={500000}
                  max={50000000}
                  step={500000}
                  value={downPayment}
                  onChange={(e) => setDownPayment(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1D352B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="calc-rate"
                    className="mb-1 block text-xs font-semibold text-[#18181B]"
                  >
                    Interest Rate (% p.a.)
                  </label>
                  <input
                    id="calc-rate"
                    type="number"
                    min={5}
                    max={20}
                    step={0.25}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-sm font-semibold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="calc-tenure"
                    className="mb-1 block text-xs font-semibold text-[#18181B]"
                  >
                    Loan Tenure (Years)
                  </label>
                  <input
                    id="calc-tenure"
                    type="number"
                    min={1}
                    max={30}
                    value={loanTenureYears}
                    onChange={(e) => setLoanTenureYears(Number(e.target.value) || 1)}
                    className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-sm font-semibold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#244235] bg-gradient-to-br from-[#1D352B] via-[#172B23] to-[#0F1E18] p-6 text-white shadow-lg lg:col-span-5">
              <div>
                <p className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
                  Estimated Max Budget
                </p>
                <p className="font-display mt-2 text-3xl font-bold tracking-tight">
                  {formatNprPrice(maxPropertyBudget)}
                </p>
                <p className="mt-1 text-xs text-white/75">
                  Based on a comfortable 45% monthly EMI-to-income ratio.
                </p>

                <div className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/75">Max Home Loan</span>
                    <span className="font-bold">{formatNprPrice(Math.round(maxLoanAmount))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/75">Down Payment</span>
                    <span className="font-bold">{formatNprPrice(downPayment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/75">Est. Monthly EMI</span>
                    <span className="font-bold text-emerald-300">
                      {formatNprPrice(Math.round(maxAllowedEmi))} /mo
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href={`/properties?listing_type=For+Sale&max_price=${maxPropertyBudget}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#1D352B] shadow-sm transition-colors hover:bg-[#F7F6F2]"
              >
                <span>Browse Properties Within Budget</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}

        {/* Tab 2: Buy vs Rent */}
        {activeTab === "buy-vs-rent" ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-[#E7E6E2] bg-white p-5 shadow-2xs lg:col-span-7">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#18181B]">
                  <label htmlFor="bvr-price">Property Purchase Price (NPR)</label>
                  <span className="font-mono text-[#047857]">
                    {formatNprPrice(propertyPrice)}
                  </span>
                </div>
                <input
                  id="bvr-price"
                  type="range"
                  min={5000000}
                  max={100000000}
                  step={500000}
                  value={propertyPrice}
                  onChange={(e) => setPropertyPrice(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1D352B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#18181B]">
                  <label htmlFor="bvr-rent">Comparable Monthly Rent (NPR)</label>
                  <span className="font-mono text-[#52525B]">
                    {formatNprPrice(monthlyRent)} /mo
                  </span>
                </div>
                <input
                  id="bvr-rent"
                  type="range"
                  min={15000}
                  max={250000}
                  step={2500}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1D352B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#18181B]">
                    Down Payment (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={90}
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#18181B]">
                    Loan Rate (%)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={20}
                    step={0.25}
                    value={buyInterestRate}
                    onChange={(e) => setBuyInterestRate(Number(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#18181B]">
                    Stay (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={stayYears}
                    onChange={(e) => setStayYears(Math.max(1, Number(e.target.value) || 1))}
                    className="h-9.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#18181B]">
                    Rent Growth (%/yr)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={annualRentGrowth}
                    onChange={(e) => setAnnualRentGrowth(Number(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E7E6E2] bg-white p-6 shadow-2xs lg:col-span-5">
              <div>
                <span
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase",
                    buyingWins
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-50 text-amber-800"
                  )}
                >
                  {buyingWins ? "Buying Looks Better" : "Renting Saves More"}
                </span>
                <h2 className="font-display mt-3 text-xl font-bold text-[#18181B]">
                  Over {stayYears} {stayYears === 1 ? "year" : "years"}
                </h2>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-xl border border-[#ECEAE4] bg-[#F7F6F2] p-3">
                    <p className="text-[#71717A]">Net Cost of Buying (after equity)</p>
                    <p className="mt-0.5 text-base font-bold text-[#18181B]">
                      {formatNprPrice(Math.max(0, netBuyCost))}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#ECEAE4] bg-[#F7F6F2] p-3">
                    <p className="text-[#71717A]">Total Cost of Renting</p>
                    <p className="mt-0.5 text-base font-bold text-[#18181B]">
                      {formatNprPrice(totalRentCost)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <Link
                  href="/properties?listing_type=For+Sale"
                  className="inline-flex items-center justify-center rounded-xl bg-[#1D352B] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#152820]"
                >
                  Explore For Sale
                </Link>
                <Link
                  href="/properties?listing_type=For+Rent"
                  className="inline-flex items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-xs font-bold text-[#18181B] hover:bg-[#F7F6F2]"
                >
                  Explore Rentals
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* Tab 3: Cost of Living */}
        {activeTab === "cost-of-living" ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-[#E7E6E2] bg-white p-5 shadow-2xs lg:col-span-7">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18181B]">
                  City Preset
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CITY_PRESETS).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        const preset = CITY_PRESETS[city];
                        setSelectedCity(city);
                        setColHousing(preset.housing);
                        setColUtilities(preset.utilities);
                        setColGroceries(preset.groceries);
                        setColTransport(preset.transport);
                      }}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        selectedCity === city
                          ? "border-[#1D352B] bg-[#1D352B] text-white"
                          : "border-[#E4E4E7] bg-[#F7F6F2] text-[#3F3F46] hover:border-[#1D352B]/40"
                      )}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: "Housing (Rent / EMI)", val: colHousing, set: setColHousing },
                  { label: "Utilities & Internet", val: colUtilities, set: setColUtilities },
                  { label: "Groceries & Dining", val: colGroceries, set: setColGroceries },
                  { label: "Transport & Fuel", val: colTransport, set: setColTransport },
                  { label: "Other Monthly Expenses", val: colOther, set: setColOther },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="mb-1 block text-xs font-semibold text-[#18181B]">
                      {field.label} (NPR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={field.val}
                      onChange={(e) => field.set(Math.max(0, Number(e.target.value) || 0))}
                      className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-sm font-semibold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E7E6E2] bg-white p-6 shadow-2xs lg:col-span-5">
              <div>
                <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#71717A] uppercase">
                  Estimated Monthly Total · {selectedCity}
                </p>
                <p className="font-display mt-2 text-3xl font-bold text-[#1D352B]">
                  {formatNprPrice(totalMonthlyLiving)}
                </p>
                <p className="mt-1 text-xs text-[#71717A]">
                  Annual estimate: {formatNprPrice(totalMonthlyLiving * 12)}
                </p>

                <div className="mt-5 space-y-2 border-t border-[#F0EFEA] pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#52525B]">Housing Share</span>
                    <span className="font-bold text-[#18181B]">
                      {totalMonthlyLiving > 0
                        ? `${Math.round((colHousing / totalMonthlyLiving) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52525B]">Living &amp; Utilities</span>
                    <span className="font-bold text-[#18181B]">
                      {formatNprPrice(totalMonthlyLiving - colHousing)}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href={`/properties?location_slug=${encodeURIComponent(selectedCity.toLowerCase())}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D352B] px-5 py-3 text-xs font-bold text-white hover:bg-[#152820]"
              >
                <span>Browse {selectedCity} Properties</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
