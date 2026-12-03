/*
 * His uploads on YouTube, as his own watch pages gave them on the read date below:
 * the address, the kind, the date it was published, its length and its title.
 * Written by a script from those pages. To refresh it, read the pages again; do not edit a title by hand.
 */

export type UploadKind = "stream" | "short" | "video";

export interface Upload {
  /** The part of its YouTube address after watch?v= */
  id: string;
  kind: UploadKind;
  /** The day it was published, as YYYY-MM-DD. */
  date: string;
  /** Its length in seconds. */
  seconds: number;
  /** Its title, word for word. */
  title: string;
}

/** The day every row below was read from YouTube. */
export const uploadsReadOn = "2026-12-02";

export const uploads: Upload[] = [
  { id: "GGeNWxoIOBQ", kind: "stream", date: "2026-08-18", seconds: 0, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "_GzV5vhuc9A", kind: "stream", date: "2026-08-17", seconds: 4028, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "Xy8d7wpRWR4", kind: "stream", date: "2026-08-05", seconds: 4938, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "vDbn_myV-Bc", kind: "stream", date: "2026-08-04", seconds: 5379, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "d7eM0UuoHGY", kind: "stream", date: "2026-08-03", seconds: 7154, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "Mc7kZfpV-S0", kind: "video", date: "2026-08-03", seconds: 203, title: "$3,500 Topstep Payout 💰 My Biggest Withdrawal Yet" },
  { id: "dKURbeZfRqc", kind: "stream", date: "2026-07-27", seconds: 2932, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "aGka79wUFcM", kind: "stream", date: "2026-07-24", seconds: 3672, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "IkyJItWpZws", kind: "stream", date: "2026-07-24", seconds: 538, title: "Live Trading - New York Session (MNQ) NASDAQ" },
  { id: "ca4BZOjvLAo", kind: "stream", date: "2026-07-23", seconds: 13107, title: "Live trading NY Session" },
  { id: "LRx85e5si08", kind: "stream", date: "2026-07-22", seconds: 4478, title: "Live trading NQ futures" },
  { id: "zqySDdRhrTM", kind: "stream", date: "2026-01-15", seconds: 0, title: "Live Trading - New York Session (MNQ) NASDAQ 1/15/26" },
  { id: "qm3FMEelgyE", kind: "stream", date: "2026-01-15", seconds: 3289, title: "Live Trading - New York Session (MNQ) NASDAQ 1/15/26" },
  { id: "C2pivDrmhvk", kind: "stream", date: "2026-01-15", seconds: 0, title: "Live Trading - New York Session (MNQ) NASDAQ 1/15/26" },
  { id: "5amtDBwcRlw", kind: "stream", date: "2026-01-15", seconds: 0, title: "Live Trading - New York Session (MNQ) NASDAQ 1/15/26" },
  { id: "BzXsn29ghJI", kind: "stream", date: "2026-01-13", seconds: 3219, title: "Live Trading - New York Session (MNQ) NASDAQ 1/13/26" },
  { id: "mUaEXE0_zOI", kind: "short", date: "2026-01-12", seconds: 34, title: "Stay patient and let the market present your setup, that's where your money is." },
  { id: "eRHZ64I89cc", kind: "stream", date: "2026-01-12", seconds: 3633, title: "Live Trading - New York Session (MNQ) NASDAQ 1/12/26" },
  { id: "CSsk3j58Dxs", kind: "stream", date: "2026-01-02", seconds: 2493, title: "Live Trading - New York Session (MNQ) NASDAQ 1/2/26" },
  { id: "cGokwWI39Pc", kind: "stream", date: "2025-12-31", seconds: 1778, title: "Live Trading - New York Session (MNQ) NASDAQ 12/31/25" },
  { id: "TyGNApQ0THI", kind: "stream", date: "2025-12-30", seconds: 3122, title: "Live Trading - New York Session (MNQ) NASDAQ 12/30/2025" },
  { id: "19c3fY9BEuk", kind: "stream", date: "2025-12-29", seconds: 3085, title: "Live Trading - New York Session (MNQ) NASDAQ 12/29/25" },
  { id: "AOHsUnq7SWA", kind: "stream", date: "2025-12-26", seconds: 4196, title: "Live Trading - New York Session (MNQ) NASDAQ 12/26/25" },
  { id: "8cynK28Bvuc", kind: "short", date: "2025-07-06", seconds: 13, title: "Kneeling Kettlebell Chops for the core🔥🔥💪🏼 #motivation #trading #fitness" },
  { id: "dY8uHhYR1EU", kind: "short", date: "2025-05-22", seconds: 4, title: "The market will test you over and over. Do you sink or do you swim?" },
  { id: "QBmXrBMNVDA", kind: "short", date: "2025-05-20", seconds: 4, title: "Master yourself, not the markets." },
  { id: "wg3cpFRPNMM", kind: "short", date: "2025-01-30", seconds: 13, title: "Despite losses and setbacks in trading, always keep the fire inside to keep going and never give up" },
  { id: "9dIfPBVGWvU", kind: "short", date: "2025-01-13", seconds: 18, title: "Trading motivation. It's not the destination that drives me, it's the drive itself. Love the process" },
  { id: "M0GznPi0tRs", kind: "short", date: "2025-01-09", seconds: 5, title: "True profitability is simple, systematic, and rooted in self awareness. Be unemotional. Know thyself" },
  { id: "Qny6apYGPNY", kind: "stream", date: "2025-01-08", seconds: 1277, title: "Live Trading - New York Session (MES) S&P 500" },
  { id: "JpF8jyRdRjE", kind: "stream", date: "2024-12-30", seconds: 2490, title: "Live Trading - New York Session (MES) S&P 500" },
  { id: "dhn4Ns1fG-s", kind: "short", date: "2024-12-29", seconds: 47, title: "Impersonations of ASFX.TV, home to the best trading coaches. Free 7-day trial in the description!" },
  { id: "Y1VCxsI3qME", kind: "short", date: "2024-12-27", seconds: 18, title: "How I made $300 in one NY trading session - easy tip for traders" },
  { id: "wEUB_P1kB1s", kind: "short", date: "2024-12-26", seconds: 15, title: "Handling losses: The key to long-term trading success" },
  { id: "O0pHL8Grd2o", kind: "stream", date: "2024-12-26", seconds: 4004, title: "Live Trading - New York Session (MES) S&P 500, (MNQ) Nasdaq" },
  { id: "3JfwFkigEa8", kind: "short", date: "2024-12-26", seconds: 14, title: "Expend that stagnant energy after your trading session!" },
  { id: "0BGlDyfTnLA", kind: "stream", date: "2024-12-25", seconds: 0, title: "NY Session LIVE STREAM- (ES) Futures" },
  { id: "fdxla-VXytw", kind: "stream", date: "2022-12-13", seconds: 6754, title: "Live Forex Trading TECHNICAL ANALYSIS (GBP/JPY)" },
  { id: "oatG655CNkc", kind: "stream", date: "2022-12-09", seconds: 12884, title: "Live Forex Trading TECHNICAL ANALYSIS (GBP/JPY)" },
  { id: "w8ZZYGYt050", kind: "stream", date: "2022-12-01", seconds: 5033, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, GBP/JPY)" },
  { id: "poWRdSYaN9c", kind: "stream", date: "2022-11-30", seconds: 3806, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "OoeIYxxdTaU", kind: "stream", date: "2022-11-29", seconds: 6540, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "u1tOFELJcWc", kind: "stream", date: "2022-11-28", seconds: 4891, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "aCoGf4-ets8", kind: "video", date: "2022-11-28", seconds: 152, title: "GBP/JPY Trade Breakdown for 11/28/22" },
  { id: "qbykKe2ZWdc", kind: "stream", date: "2022-11-25", seconds: 7669, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "WmEcbZTluTk", kind: "stream", date: "2022-11-24", seconds: 22938, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "sLC0cNqc7Qc", kind: "stream", date: "2022-11-21", seconds: 7681, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "J9YdrqwiHQU", kind: "stream", date: "2022-11-18", seconds: 12650, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "lU4S7C7geZw", kind: "stream", date: "2022-11-17", seconds: 22557, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "f_yjHaXEmI0", kind: "stream", date: "2022-11-15", seconds: 1713, title: "PPI high volatility news event strategy" },
  { id: "_DLxyQXmLbo", kind: "stream", date: "2022-11-14", seconds: 11933, title: "Loss recovery by switching directional bias" },
  { id: "jBfWWJgUBA8", kind: "stream", date: "2022-11-11", seconds: 7471, title: "Loss recovery by switching directional bias" },
  { id: "t8r1RminW2A", kind: "stream", date: "2022-11-10", seconds: 3573, title: "USD CPI high volatility news strategy" },
  { id: "gAYtYRSL00w", kind: "stream", date: "2022-11-09", seconds: 6681, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "1nT-u_3Cvsw", kind: "stream", date: "2022-11-09", seconds: 2116, title: "Loss recovery by hedging" },
  { id: "uZK8-b8QMvY", kind: "stream", date: "2022-11-07", seconds: 8895, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "Nwr5PUdg-CQ", kind: "stream", date: "2022-11-04", seconds: 2366, title: "US 30 NFP Scalping" },
  { id: "qG3Si80DHws", kind: "stream", date: "2022-11-03", seconds: 6347, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "k4U7uSwm6as", kind: "stream", date: "2022-11-02", seconds: 1426, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "A2jj2x6_ZcU", kind: "stream", date: "2022-11-01", seconds: 14480, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "FKb415yWqhs", kind: "stream", date: "2022-10-31", seconds: 4426, title: "Live Forex Trading NY SESSION TECHNICAL CHART ANALYSIS (US30, XAU/USD, GBP/JPY)" },
  { id: "eWsAvyXwyzM", kind: "stream", date: "2022-10-28", seconds: 8220, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) TECHNICAL CHART ANALYSIS" },
  { id: "3u_HwOgYNos", kind: "stream", date: "2022-10-27", seconds: 5802, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) TECHNICAL CHART ANALYSIS" },
  { id: "NoBZqY8e-YE", kind: "stream", date: "2022-10-26", seconds: 14292, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) TECHNICAL CHART ANALYSIS" },
  { id: "hdARPlst-4A", kind: "stream", date: "2022-10-25", seconds: 5551, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "D9MllBwsKFk", kind: "stream", date: "2022-10-24", seconds: 24563, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "UW7cw95DvIQ", kind: "stream", date: "2022-10-21", seconds: 12780, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "qvJsy8mK84w", kind: "stream", date: "2022-10-20", seconds: 7946, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "V1p6g_N78cQ", kind: "stream", date: "2022-10-20", seconds: 3157, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "DRWFEdH2iEM", kind: "stream", date: "2022-10-19", seconds: 16510, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "D7wygTRiMSQ", kind: "stream", date: "2022-10-19", seconds: 17140, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "bawGSLaKH4I", kind: "stream", date: "2022-10-14", seconds: 2215, title: "Live Trading Forex (XAU/USD, GBP/JPY)" },
  { id: "7ftYWQwtTlY", kind: "stream", date: "2022-10-14", seconds: 25691, title: "Live Forex Trading Education STREAM SETUP" },
  { id: "6ptTsPIGDS0", kind: "stream", date: "2022-10-14", seconds: 955, title: "Live Forex Trading NY SESSION (XAUUSD, GBPJPY) GOLD TECHINCAL CHART ANALYSIS" },
  { id: "tuCUnNeZINI", kind: "stream", date: "2022-10-13", seconds: 12524, title: "Live Forex Trading Education XAUUSD GBPJPY" },
];
