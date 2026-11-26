// HomeLedger seed data: the Alvarez household, November 2026.
// Maya (school nurse) and Jon (electrician), two kids (8 and 11).
// All figures are this example household's real numbers.

export const MONTHS = [
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
  { id: '2026-12', label: 'December 2026' },
];
export const DEFAULT_MONTH = '2026-11';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', planned: 1650 },
  { id: 'groceries', name: 'Groceries', planned: 720 },
  { id: 'transport', name: 'Transport', planned: 430 },
  { id: 'utilities', name: 'Utilities', planned: 385 },
  { id: 'health', name: 'Health', planned: 260 },
  { id: 'kids', name: 'Kids & school', planned: 310 },
  { id: 'dining', name: 'Dining out', planned: 240 },
  { id: 'fun', name: 'Fun & streaming', planned: 180 },
  { id: 'clothes', name: 'Clothes & home', planned: 150 },
  { id: 'savings', name: 'Savings & debt', planned: 900 },
];

export const INCOME = [
  { source: "Maya's salary — school nurse", amount: 3850 },
  { source: "Jon's salary — electrician", amount: 4200 },
  { source: 'Jon weekend call-outs', amount: 640 },
  { source: 'Maya tutoring', amount: 320 },
  { source: 'Interest & cashback', amount: 41 },
];

// 25 expenses, November 1–25, totalling $3,549.88.
export const SEED_EXPENSES = [
  { id: 'e01', date: '2026-11-01', desc: 'Mortgage payment', category: 'housing', amount: 1480.00, note: 'Monthly mortgage' },
  { id: 'e02', date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'groceries', amount: 186.40, note: 'Weekly groceries' },
  { id: 'e03', date: '2026-11-03', desc: 'Electric bill', category: 'utilities', amount: 142.75, note: 'October usage' },
  { id: 'e04', date: '2026-11-04', desc: 'Fuel — Jon', category: 'transport', amount: 58.20, note: 'Petrol' },
  { id: 'e05', date: '2026-11-05', desc: 'Internet & phones', category: 'utilities', amount: 118.00, note: 'Monthly plan' },
  { id: 'e06', date: '2026-11-06', desc: 'Pharmacy', category: 'health', amount: 24.90, note: 'Prescriptions' },
  { id: 'e07', date: '2026-11-07', desc: 'Pizza night', category: 'dining', amount: 32.50, note: 'Friday treat' },
  { id: 'e08', date: '2026-11-08', desc: 'GreenMart weekly shop', category: 'groceries', amount: 172.15, note: 'Weekly groceries' },
  { id: 'e09', date: '2026-11-09', desc: 'Bus passes', category: 'transport', amount: 46.00, note: 'Kids bus passes' },
  { id: 'e10', date: '2026-11-10', desc: 'Swimming lessons', category: 'health', amount: 64.00, note: 'Kids swimming' },
  { id: 'e11', date: '2026-11-11', desc: 'Gas bill', category: 'utilities', amount: 86.30, note: 'October usage' },
  { id: 'e12', date: '2026-11-12', desc: 'School trip', category: 'kids', amount: 28.00, note: 'Museum trip' },
  { id: 'e13', date: '2026-11-13', desc: 'Cinema', category: 'fun', amount: 41.00, note: 'Family film night' },
  { id: 'e14', date: '2026-11-14', desc: 'GreenMart weekly shop', category: 'groceries', amount: 194.60, note: 'Weekly groceries' },
  { id: 'e15', date: '2026-11-15', desc: 'Fuel — Maya', category: 'transport', amount: 52.40, note: 'Petrol' },
  { id: 'e16', date: '2026-11-16', desc: 'School books', category: 'kids', amount: 36.75, note: 'Workbooks' },
  { id: 'e17', date: '2026-11-17', desc: 'Dentist check-up', category: 'health', amount: 45.00, note: 'Jon check-up' },
  { id: 'e18', date: '2026-11-18', desc: 'Birthday dinner', category: 'dining', amount: 87.40, note: "Maya's birthday" },
  { id: 'e19', date: '2026-11-19', desc: 'Water bill', category: 'utilities', amount: 54.60, note: 'October usage' },
  { id: 'e20', date: '2026-11-20', desc: 'Winter coats', category: 'clothes', amount: 118.00, note: 'Two kids coats' },
  { id: 'e21', date: '2026-11-21', desc: 'GreenMart weekly shop', category: 'groceries', amount: 168.90, note: 'Weekly groceries' },
  { id: 'e22', date: '2026-11-22', desc: 'Streaming subscription', category: 'fun', amount: 22.98, note: 'Monthly streaming' },
  { id: 'e23', date: '2026-11-23', desc: 'Pizza night', category: 'dining', amount: 29.80, note: 'Friday treat' },
  { id: 'e24', date: '2026-11-24', desc: 'Car service fund', category: 'transport', amount: 80.00, note: 'Saving for service' },
  { id: 'e25', date: '2026-11-25', desc: 'GreenMart weekly shop', category: 'groceries', amount: 179.25, note: 'Weekly groceries' },
];

// $14,470 saved of $36,050.
export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', saved: 8450, target: 12000, due: '2027-06-30', monthly: 300, note: 'Six months of essentials' },
  { id: 'g2', name: 'Family summer holiday', saved: 1980, target: 3200, due: '2027-05-01', monthly: 175, note: 'Two weeks by the coast' },
  { id: 'g3', name: 'New washing machine', saved: 620, target: 850, due: '2027-01-31', monthly: 115, note: 'Current one is rattling' },
  { id: 'g4', name: "Kids' college fund", saved: 3420, target: 20000, due: '2032-08-01', monthly: 240, note: 'Slow and steady' },
];

// 9 bills; still due $230.98 (Home insurance $170, Streaming $22.98, Gym $38).
export const SEED_BILLS = [
  { id: 'b1', name: 'Mortgage', amount: 1480.00, day: 1, paid: true },
  { id: 'b2', name: 'Electric', amount: 142.75, day: 3, paid: true },
  { id: 'b3', name: 'Internet & phones', amount: 118.00, day: 9, paid: true },
  { id: 'b4', name: 'Car insurance', amount: 96.50, day: 12, paid: true },
  { id: 'b5', name: 'Gas', amount: 86.30, day: 19, paid: true },
  { id: 'b6', name: 'Water', amount: 54.60, day: 24, paid: true },
  { id: 'b7', name: 'Home insurance', amount: 170.00, day: 27, paid: false },
  { id: 'b8', name: 'Streaming', amount: 22.98, day: 28, paid: false },
  { id: 'b9', name: 'Gym', amount: 38.00, day: 28, paid: false },
];

export const GUIDE_TIPS = [
  { title: 'Pay yourself first', body: 'Move savings on payday, before spending starts. What never hits checking never gets spent.' },
  { title: 'Give every dollar a job', body: 'Planned, saved, or spent on purpose. Unassigned money drifts — this household still has $3,826 without a job.' },
  { title: 'Track the small leaks', body: 'Coffee, delivery fees and subscriptions add up faster than big purchases. Check them weekly.' },
  { title: 'One account per job', body: 'Separate pots for bills, food, fun and goals, so one never eats another by accident.' },
  { title: 'Weekly 15-minute review', body: 'Check the plan every Sunday. Small corrections beat big rescues at the end of the month.' },
  { title: 'Buffer before extras', body: 'Keep a $200 cushion in checking so a surprise never becomes debt.' },
  { title: 'Plan lumpy months', body: 'Birthdays, car service and school trips belong in the plan, not in a panic.' },
  { title: 'Automate', body: 'Set transfers and bill pay to run themselves. Willpower is a bad reminder.' },
];

export function money(n) {
  // Guard against NaN/Infinity from bad input: show $0.00, never $NaN.
  const v = Number(n);
  const safe = Number.isFinite(v) ? v : 0;
  return '$' + safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}
export function pct(n) {
  return Math.round(Number(n) * 100) + '%';
}
export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
