// Regenerate the README screenshots in docs/screenshots from a fictional demo workspace.
// Usage: start the app with `npm run dev`, then run `npm run screenshots`.
// Requires Google Chrome; the clock is pinned so the figures stay reproducible.

import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUT = new URL("../docs/screenshots", import.meta.url).pathname;
const APP_URL = process.env.APP_URL ?? "http://localhost:3000/";
const NOW = new Date("2026-12-18T12:00:00");

const tx = (id, merchant, day, amount, category, extra = {}) => ({
  id, merchant, note: extra.note ?? "Imported statement", date: `Dec ${day}, 2026`, amount, category,
  initials: merchant[0], tone: amount > 0 ? "green" : "mint", monthKey: "December 2026", ...extra,
});
const nov = (id, merchant, day, amount, category) => ({
  id, merchant, note: "Imported statement", date: `Nov ${day}, 2026`, amount, category,
  initials: merchant[0], tone: amount > 0 ? "green" : "mint", monthKey: "November 2026",
});

const cats = [
  ["housing", "Housing", 1850, "#a99bf7", "⌂"], ["groceries", "Groceries", 520, "#f2b866", "✣"],
  ["utilities", "Utilities", 260, "#83c8f1", "⌁"], ["dining", "Dining", 220, "#f18eaa", "♨"],
  ["transportation", "Transportation", 180, "#83d4ba", "↝"], ["shopping", "Shopping", 150, "#e9a4d2", "◇"],
  ["entertainment", "Entertainment", 80, "#8db0e8", "♪"], ["health", "Health", 90, "#ef9a8d", "+"],
  ["other", "Other", 50, "#aaa4a8", "…"],
].map(([id, name, limit, color, icon]) => ({ id, name, limit, color, icon, custom: false }));
cats.push({ id: "custom-gifts-1", name: "Gifts", limit: 200, color: "#7f9cf5", icon: "G", custom: true });

const workspace = {
  settings: { monthlyIncome: 5800, spendingLimit: 3600, currency: "CAD" },
  categories: cats,
  transactions: [
    tx(1, "Payroll Deposit", 1, 2900, "Income", { note: "Bi-weekly pay" }),
    tx(2, "Maple Street Rent", 1, -1850, "Housing", { note: "December rent" }),
    tx(3, "Fresh Basket Market", 3, -112.48, "Groceries"),
    tx(4, "Northern Hydro", 4, -96.2, "Utilities"),
    tx(5, "City Transit Pass", 4, -128, "Transportation"),
    tx(6, "Corner Cafe", 6, -18.75, "Dining"),
    tx(7, "Fresh Basket Market", 9, -94.31, "Groceries"),
    tx(8, "Brooklyn Bagel Co", 10, -21.75, "Dining", { originalAmount: 15, originalCurrency: "USD", exchangeRate: 1.45, note: "Travel" }),
    tx(9, "Fibre Internet", 11, -75, "Utilities"),
    tx(10, "Streamly Subscription", 12, -16.99, "Entertainment"),
    tx(11, "Harbour Pharmacy", 13, -32.4, "Health"),
    tx(12, "Payroll Deposit", 15, 2900, "Income", { note: "Bi-weekly pay" }),
    tx(13, "Holiday Bookshop", 15, -64.2, "Gifts"),
    tx(14, "Lakeside Restaurant", 16, -78.6, "Dining"),
    tx(15, "Card Payment — Thank You", 16, 640, "Payments & transfers"),
    tx(16, "Pinewood Outfitters", 17, -89.99, "Shopping", { review: true }),
    tx(17, "QWK*MRKT 4471", 17, -27.35, "Other", { review: true }),
    nov(101, "Maple Street Rent", 1, -1850, "Housing"),
    nov(102, "Fresh Basket Market", 8, -143.9, "Groceries"),
    nov(103, "Northern Hydro", 5, -88.1, "Utilities"),
    nov(104, "Payroll Deposit", 14, 2900, "Income"),
  ],
  accounts: [
    { id: "a1", name: "Everyday Chequing", kind: "asset", type: "Chequing", balance: 3420 },
    { id: "a2", name: "High-Interest Savings", kind: "asset", type: "Savings", balance: 9800 },
    { id: "a3", name: "TFSA", kind: "asset", type: "Investment", balance: 14250 },
    { id: "a4", name: "Rewards Mastercard", kind: "liability", type: "Credit card", balance: 640 },
    { id: "a5", name: "Student Loan", kind: "liability", type: "Loan", balance: 11200 },
  ],
  goals: [
    { id: "g1", name: "Emergency fund", targetAmount: 15000, currentAmount: 9800, targetDate: "2027-09-01" },
    { id: "g2", name: "Lisbon trip", targetAmount: 3500, currentAmount: 1250, targetDate: "2027-06-15" },
  ],
  recurringItems: [
    { id: "r1", name: "Rent", amount: 1850, category: "Housing", frequency: "Monthly", nextDate: "2027-01-01" },
    { id: "r2", name: "Phone plan", amount: 55, category: "Utilities", frequency: "Monthly", nextDate: "2026-12-22" },
    { id: "r3", name: "Gym membership", amount: 24, category: "Health", frequency: "Every two weeks", nextDate: "2026-12-26" },
    { id: "r4", name: "Cloud storage", amount: 129, category: "Entertainment", frequency: "Yearly", nextDate: "2027-03-04" },
  ],
};

const importCsv = `Transaction Date,Description,Debit,Credit,Original Amount,Original Currency,Exchange Rate
2026-12-18,Fresh Basket Market,58.12,,,,
2026-12-18,Uber Trip,23.40,,,,
2026-12-18,Seattle Coffee Roasters,8.70,,6.00,USD,1.45
2026-12-18,Galleria Gift Shop,45.00,,,,
2026-12-18,Freelance Deposit,,750.00,,,
`;
const csvPath = join(tmpdir(), "december-statement.csv");
mkdirSync(OUT, { recursive: true });
writeFileSync(csvPath, importCsv);

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1600 / 1440, colorScheme: "light" });
const page = await ctx.newPage();
await page.clock.install({ time: NOW });
await page.clock.resume();

const shot = async (name, opts = {}) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${name}.png`, ...opts });
  console.log("saved", name);
};
const nav = async (label) => { await page.locator(".main-nav").getByRole("button", { name: label, exact: true }).click(); await page.waitForTimeout(300); };

// 1. First-run setup on an empty workspace
await page.goto(APP_URL);
await page.getByText("Budget settings & backup").waitFor();
await shot("first-run-setup");

// Seed demo workspace and reload
await page.evaluate((ws) => new Promise((resolve, reject) => {
  const req = indexedDB.open("pocketwise", 1);
  req.onupgradeneeded = () => {
    const db = req.result;
    for (const [n, o] of [["workspace"], ["statements", { keyPath: "id" }], ["statementFiles"]]) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n, o);
  };
  req.onsuccess = () => { const t = req.result.transaction("workspace", "readwrite"); t.objectStore("workspace").put(ws, "current"); t.oncomplete = () => { req.result.close(); resolve(); }; t.onerror = reject; };
  req.onerror = reject;
}), workspace);
await page.reload();
await page.getByText("Here’s your money story.").waitFor();
await shot("dashboard");

await nav("Transactions");
await shot("transactions");
await page.getByRole("button", { name: /Brooklyn Bagel/ }).first().click();
await shot("edit-transaction");
await page.locator(".modal-close").click();

await nav("Budget");
await shot("budget");
await page.getByRole("button", { name: /Edit Dining limit/ }).click();
await shot("edit-category");
await page.locator(".modal-close").click();

await nav("Forecast & plan");
await shot("forecast", { fullPage: true });
await page.locator(".section-switch").getByRole("button", { name: "Goals & accounts" }).click();
await shot("goals-and-accounts", { fullPage: true });

await nav("Import");
await page.locator("input[type=file]").setInputFiles(csvPath);
await page.getByText("Review import").waitFor();
await shot("import-review", { fullPage: true });

await nav("Settings");
await shot("settings");

await browser.close();
