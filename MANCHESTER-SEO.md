# Manchester SEO: keep the existing rankings

The old site (React/CRA, `propertymaintenancemanchester.co.uk`) already ranks. This rebuild must not lose that.

## Done
- Domain, brand name, GA4 property (`G-9RF7QDJL8Q`) carried over from the old site. Swift's Google Ads and Clarity IDs were removed (blank in `web/src/analytics.ts`).
- Town URLs keep the OLD pattern `/<town>-property-maintenance` (helper `townPath()` in `web/src/content.ts`), not the template's `/property-maintenance-<town>/`.
- `web/public/_redirects` 301s `/<town>-handyman` -> `/<town>-property-maintenance` and `/thankyou` -> `/thank-you`.
- Leads: the quote form goes to the SAME admin portal as the other sites (`/api/leads/intake`), tagged `Via propertymaintenancemanchester.co.uk` in the lead's note. No second portal.

## Still to do before launch (otherwise these old URLs 404 and lose rankings)
Old URLs that need a page in `web/src/data/towns.json` (slug = URL minus `-property-maintenance`), written with real, true local facts:
- [ ] /altrincham-property-maintenance
- [ ] /ashton-under-lyne-property-maintenance
- [ ] /audenshaw-property-maintenance
- [ ] /burnage-property-maintenance
- [ ] /bury-central-property-maintenance
- [ ] /cheadle-property-maintenance
- [ ] /chorlton-property-maintenance
- [ ] /deansgate-property-maintenance
- [ ] /didbsury-property-maintenance
- [ ] /droylsden-property-maintenance
- [ ] /eccles-property-maintenance
- [ ] /fallowfield-property-maintenance
- [ ] /farnworth-property-maintenance
- [ ] /gorton-property-maintenance
- [ ] /harpurhey-property-maintenance
- [ ] /hulme-property-maintenance
- [ ] /hyde-property-maintenance
- [ ] /leigh-property-maintenance
- [ ] /littleborough-property-maintenance
- [ ] /longsight-property-maintenance
- [ ] /middleton-property-maintenance
- [ ] /moss-side-property-maintenance
- [ ] /moston-property-maintenance
- [ ] /openshaw-property-maintenance
- [ ] /pendlebury-property-maintenance
- [ ] /prestwich-property-maintenance
- [ ] /radcliffe-property-maintenance
- [ ] /rusholme-property-maintenance
- [ ] /sale-property-maintenance
- [ ] /shaw-property-maintenance
- [ ] /stretford-property-maintenance
- [ ] /swinton-property-maintenance
- [ ] /tottington-property-maintenance
- [ ] /urmston-property-maintenance
- [ ] /whalley-range-property-maintenance
- [ ] /whitefield-property-maintenance
- [ ] /wythenshawe-property-maintenance

Already have a town entry (10): /bolton-property-maintenance, /bury-property-maintenance, /manchester-property-maintenance, /oldham-property-maintenance, /rochdale-property-maintenance, /salford-property-maintenance, /stockport-property-maintenance, /tameside-property-maintenance, /trafford-property-maintenance, /wigan-property-maintenance

Also: the old `/landlords` and `/commercial` URLs exist in the new site. Rewrite page titles so the Home page targets "property maintenance Manchester" (the template's home leads with inspection reports; change `Home.tsx` title/H1/description), set `TOP_TOWNS` and `NAV`, and replace Swift-specific copy, the Swift company number in `Misc.tsx` and the Manchester contact details. Keep the old meta description wording about Manchester and Liverpool. After launch submit the sitemap in Search Console and compare indexed URLs with the list above.
