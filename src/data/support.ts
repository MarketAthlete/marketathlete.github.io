/*
 * The Support window. It lists the ways that exist today, each on a page of
 * Erkan's own. Nothing on this site takes a payment, holds anything or
 * connects to a wallet. A row for money appears only when supportHandle in
 * site.ts is filled in, and only Erkan supplies one.
 *
 * No referral links and no discount codes, of Erkan's or of anyone else's:
 * this house is a portfolio, not a shop. Erkan's own pages carry those.
 */
export const support = {
  title: "Support",
  lead: "The ways that exist today. Each one happens on a page of Erkan's own. Nothing in this house takes a payment.",
  ways: [
    { name: "Watch a session", text: "Show up live, or watch a past stream.", link: { label: "Market Athlete on YouTube", href: "https://www.youtube.com/@marketathlete" } },
    { name: "Subscribe and follow", text: "A few hundred people have so far.", link: { label: "Erkan on X", href: "https://x.com/market_athlete" } },
  ],
  elsewhere: {
    title: "What this house leaves out",
    text: "The tools and firms Erkan uses are listed by Erkan under each live stream. This house carries no referral links and no codes: it is a portfolio, not a shop.",
    link: { label: "Erkan's live streams, on YouTube", href: "https://www.youtube.com/@marketathlete/streams" },
  },
  moneyTitle: "Send something",
  none: "",
};
