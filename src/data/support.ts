/*
 * Support: the one list behind both the Support window (from the bar, and from
 * the foot of every page) and the Support page (/support/). They are drawn by
 * one component, so they cannot differ. It lists the ways that exist today, each on a page of
 * Erkan's own or one Erkan publishes. Nothing on this site takes a payment,
 * holds anything or connects to a wallet. A row for money appears only when
 * supportHandle in site.ts is filled in, and only Erkan supplies one.
 *
 * Erkan's own referral links are listed, exactly as Erkan publishes them,
 * and said plainly to be referral links. They are not the point of the
 * house: this is a portfolio first. Nobody else's links or codes go here,
 * and none goes anywhere else in the house.
 *
 * Two places are kept, and each says so plainly:
 *   wallet  a way to give straight from one's own wallet. It is kept until
 *           Erkan gives an address. When Erkan does, it goes in site.ts
 *           (supportHandle), and the window shows it in this place.
 *   deals   last in the window: a code or a deal of Erkan's own. It is kept
 *           until Erkan publishes one.
 * NO HELPER EVER SUPPLIES, INVENTS OR GUESSES an address, a handle or a code.
 * The window still takes no payment and holds nothing.
 */
export const support = {
  title: "Support",
  href: "/support/",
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
  wallet: {
    title: "Straight from your own wallet",
    kept: "A way to give straight from your own wallet, with nobody in between. It is kept until Erkan gives an address.",
  },
  deals: {
    title: "Erkan's own code or deals",
    kept: "A code or a deal of Erkan's own. It is kept until Erkan publishes one.",
  },
};
