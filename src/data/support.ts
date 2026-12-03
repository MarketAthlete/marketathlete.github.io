/*
 * The Support window. It lists the ways that exist today, each on a page of
 * Erkan's own or one Erkan publishes. Nothing on this site takes a payment,
 * holds anything or connects to a wallet. A row for money appears only when
 * supportHandle in site.ts is filled in, and only Erkan supplies one.
 *
 * Erkan's own referral links are listed last, exactly as Erkan publishes
 * them, and said plainly to be referral links. They are not the point of the
 * house: this is a portfolio first. Nobody else's links or codes go here,
 * and none goes anywhere else in the house.
 */
export const support = {
  title: "Support",
  lead: "The ways that exist today. Each one happens on a page of Erkan's own. Nothing in this house takes a payment.",
  ways: [
    { name: "Watch a session", text: "Show up live, or watch a past stream.", link: { label: "Market Athlete on YouTube", href: "https://www.youtube.com/@marketathlete" } },
    { name: "Subscribe and follow", text: "A few hundred people have so far.", link: { label: "Erkan on X", href: "https://x.com/market_athlete" } },
  ],
  linksTitle: "The links Erkan publishes",
  linksLead: "Erkan lists these under the live streams. They are Erkan's own referral links, exactly as published.",
  links: [
    { label: "TradeZella", note: "\"Best Journaling software\"", href: "https://tradezella.com/?fpr=erkan42" },
    { label: "Tradeify", note: "\"TRADE WITH TRADEIFY\"", href: "https://tradeify.co/marketathlete/ref/14847/" },
    { label: "Top One Futures", note: "\"TRADE WITH TOP ONE FUTURES\"", href: "https://toponefutures.com/?linkId=lp_707970&sourceId=marketathlete&tenantId=toponefutures" },
  ],
  linksSource: { label: "under a stream of 18 August 2026", href: "https://www.youtube.com/watch?v=GGeNWxoIOBQ" },
  moneyTitle: "Send something",
  none: "",
};
