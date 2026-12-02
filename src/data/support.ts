/*
 * The Support window. It lists the ways that exist today, each on a page of
 * Erkan's own or one Erkan publishes. Nothing on this site takes a payment,
 * holds anything or connects to a wallet. A row for money appears only when
 * supportHandle in site.ts is filled in, and only Erkan supplies one.
 */
export const support = {
  title: "Back Erkan",
  lead: "The ways that exist today. Each one happens on a page of Erkan's own. Nothing in this house takes a payment.",
  ways: [
    { name: "Watch a session", text: "Show up live, or watch a past stream.", link: { label: "Market Athlete on YouTube", href: "https://www.youtube.com/@marketathlete" } },
    { name: "Subscribe and follow", text: "A few hundred people have so far. One more is noticed.", link: { label: "Erkan on X", href: "https://x.com/market_athlete" } },
    { name: "Pass the house on", text: "Send this address to one trader who would like the door.", link: { label: "marketathlete.github.io", href: "/" } },
  ],
  linksTitle: "The links Erkan publishes",
  linksLead: "Erkan lists these under the live streams. They are Erkan's own referral links, exactly as published.",
  links: [
    { label: "TradeZella", note: "\"Best Journaling software\"", href: "https://tradezella.com/?fpr=erkan42" },
    { label: "Tradeify", note: "\"Trade with Tradeify\"", href: "https://tradeify.co/marketathlete/ref/14847/" },
    { label: "Top One Futures", note: "\"Trade with Top One Futures\"", href: "https://toponefutures.com/?linkId=lp_707970&sourceId=marketathlete&tenantId=toponefutures" },
  ],
  linksSource: { label: "under a stream of 18 August 2026", href: "https://www.youtube.com/watch?v=GGeNWxoIOBQ" },
  moneyTitle: "Send something",
  none: "",
};
