import { plans, RESERVATION_FEE, termRates } from "./data";

export type PayOption = "full" | "term";

export function computeBreakdown(price: number, planId: string, option: PayOption, term: number) {
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const reservation = plan.resFee ? RESERVATION_FEE : 0;
  const downpayment = Math.round(price * plan.dpRate);
  const dueNow = reservation + downpayment;
  const balance = price - reservation - downpayment;
  if (option === "full") {
    return { plan, reservation, downpayment, dueNow, balance, rate: 0, months: 0, monthly: 0, totalInterest: 0, totalPayable: balance, payToday: dueNow + balance, remaining: 0 };
  }
  const rate = termRates[term];
  const months = term * 12;
  const r = rate / 12;
  const monthly = (balance * r) / (1 - Math.pow(1 + r, -months));
  const totalPayable = monthly * months;
  const totalInterest = totalPayable - balance;
  return { plan, reservation, downpayment, dueNow, balance, rate, months, monthly, totalInterest, totalPayable, payToday: dueNow, remaining: totalPayable };
}

export function amortization(balance: number, rate: number, months: number, monthly: number) {
  const rows: { month: number; payment: number; principal: number; interest: number; remaining: number }[] = [];
  let remaining = balance;
  const r = rate / 12;
  for (let m = 1; m <= months; m++) {
    const interest = remaining * r;
    const principal = monthly - interest;
    remaining = Math.max(0, remaining - principal);
    rows.push({ month: m, payment: monthly, principal, interest, remaining });
  }
  return rows;
}
