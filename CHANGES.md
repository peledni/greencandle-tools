# Changes

## 2026-12-25: self-serve tools first, all 20 APIs listed

- `public/index.html`: "Instant Self-Serve Tools", with the Shopify guides block inside it, now sits above "Free tools".
- `public/index.html`: ten more RapidAPI listings, for all 20 public APIs. The intro, meta descriptions and JSON-LD ItemList now say 20.
- `public/api-reference.html`: the descriptions now say the page covers 10 of the 20 APIs. The endpoint list itself is unchanged.

## 2026-12-25: Shopify customs data guides

- `public/guides.html` and `public/guides/`: an index and three guides on HS codes, country of origin and customs CSV imports for Shopify merchants. Plain HTML with JSON-LD and no other scripts, so the CSP in `public/_headers` is unchanged.
- `public/index.html`: a "Shopify customs data guides" block under the self-serve tools. "Guides" added to the menus and footers.
- `public/llms.txt`, `public/sitemap.xml` and `public/styles.css`: entries and styles for the new pages.
- The guides link to the Customs Ready support page. Change that to the app's listing once it is public.

## 2026-12-24: Shopify CSV Import Fixer and AI crawler rules

- `public/index.html` and `public/llms.txt`: added Shopify CSV Import Fixer, https://shopify-csv.greencandle.ai (free check, $19 one-time), for 14 self-serve web apps in total.
- `public/robots.txt`: added explicit `Allow: /` rules for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-Web, PerplexityBot, Google-Extended and Applebot-Extended. The `*` rule and sitemap line are unchanged.

## 2026-12-24: feed, app privacy and API audit tools

`public/index.html`, "Instant Self-Serve Tools" section. Three entries added after the existing ten, in the same markup and style, for 13 greencandle.ai web apps in total:

- Product Feed & Merchant CSV/XML Fixer, https://feed-fix.greencandle.ai (free health check, $29 one-time pack)
- App Store & Play Store Privacy Compliance Fixer, https://app-privacy.greencandle.ai (free readiness scan, $24 one-time pack)
- OpenAPI & API Security Compliance Scanner, https://api-audit.greencandle.ai (free audit, $29 one-time pack)

Not changed:

- `public/sitemap.xml`: `lastmod` for the home page was already 2026-12-24. The other two pages were not edited, so they keep their dates.
- JSON-LD: the only ItemList covers the 10 RapidAPI APIs, not the web apps, and the page has no web app count to update.
