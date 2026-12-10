# Website onboarding checklist

Use this after every production deployment. The canonical production URL is
`https://shreyas-pawar-portfolio.vercel.app` unless `NEXT_PUBLIC_SITE_URL` is set.

## 1. Deploy and metadata

- [ ] Deploy the latest commit to Vercel.
- [ ] Confirm the production domain in `NEXT_PUBLIC_SITE_URL` has no trailing slash.
- [ ] Open the homepage source and verify:
  - [ ] `<title>` is `Shreyas Pawar | AI, Geospatial & Full-Stack Developer`.
  - [ ] `<meta property="og:image">` points to `/og-image.png`.
  - [ ] `<meta name="twitter:card" content="summary_large_image">` is present.
  - [ ] `<link rel="icon">` and `<link rel="apple-touch-icon">` are present.
  - [ ] `<link rel="manifest">` is present.
- [ ] Test the social preview with:
  - [ ] [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
  - [ ] [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)
  - [ ] [X Card Validator](https://cards-dev.x.com/validator)

## 2. Crawling and sitemap

- [ ] Confirm `https://shreyas-pawar-portfolio.vercel.app/robots.txt` returns 200.
- [ ] Confirm `https://shreyas-pawar-portfolio.vercel.app/sitemap.xml` returns 200.
- [ ] Confirm the sitemap contains the homepage, `/3d` and every project page.
- [ ] Confirm `/api/` and `/demo` are disallowed in `robots.txt`.

## 3. Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console).
2. Add a property:
   - Use **Domain** verification for the whole domain (DNS TXT record), or
   - Use **URL prefix** verification for `https://shreyas-pawar-portfolio.vercel.app/`.
3. Verify ownership:
   - **URL prefix / HTML tag:** copy only the `content` value from Google's meta tag into `GOOGLE_SITE_VERIFICATION` in Vercel environment variables, redeploy, then click **Verify**.
   - **Domain / DNS:** add the TXT record Google provides to the domain's DNS settings, then click **Verify**.
4. Open **Indexing -> Sitemaps**.
5. Submit `sitemap.xml`.
6. Open **URL Inspection**, enter the homepage URL, and click **Request indexing**.
7. Check back after a few days:
   - [ ] **Pages** report shows the homepage and project pages indexed.
   - [ ] **Sitemaps** report shows success and discovered URLs.
   - [ ] **Performance** report starts collecting impressions.
8. Fix any **Page indexing** issues Google reports, then request validation.

## 4. Post-launch checks

- [ ] Run `npx tsc --noEmit`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `npm run test:e2e` and keep only the known `workspace.spec.ts` CSP failure if it is still unrelated.
- [ ] Re-run `node scripts/fetch-activity.mjs` if GitHub activity should be refreshed.
- [ ] Re-run `node scripts/generate-brand-assets.mjs` after changing the name, role, avatar or icon design.
