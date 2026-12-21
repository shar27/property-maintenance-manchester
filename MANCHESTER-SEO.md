# Manchester SEO: keep the existing rankings

The old site (React/CRA, `propertymaintenancemanchester.co.uk`) already ranks. This rebuild must not lose that.

## Done
- Domain, brand name, GA4 property (`G-9RF7QDJL8Q`) carried over from the old site. Swift's Google Ads and Clarity IDs were removed (blank in `web/src/analytics.ts`).
- Town URLs keep the OLD pattern `/<town>-property-maintenance` (helper `townPath()` in `web/src/content.ts`), not the template's `/property-maintenance-<town>/`.
- `web/public/_redirects` 301s `/<town>-handyman` -> `/<town>-property-maintenance` and `/thankyou` -> `/thank-you`.
- Leads: the quote form goes to the SAME admin portal as the other sites (`/api/leads/intake`), tagged `Via propertymaintenancemanchester.co.uk` in the lead's note. No second portal.

## Old town pages (all now exist, with locally-specific text: proofread facts before launch)

- [x] /altrincham-property-maintenance
- [x] /ashton-under-lyne-property-maintenance
- [x] /audenshaw-property-maintenance
- [x] /burnage-property-maintenance
- [x] /bury-central-property-maintenance
- [x] /cheadle-property-maintenance
- [x] /chorlton-property-maintenance
- [x] /deansgate-property-maintenance
- [x] /didbsury-property-maintenance
- [x] /droylsden-property-maintenance
- [x] /eccles-property-maintenance
- [x] /fallowfield-property-maintenance
- [x] /farnworth-property-maintenance
- [x] /gorton-property-maintenance
- [x] /harpurhey-property-maintenance
- [x] /hulme-property-maintenance
- [x] /hyde-property-maintenance
- [x] /leigh-property-maintenance
- [x] /littleborough-property-maintenance
- [x] /longsight-property-maintenance
- [x] /middleton-property-maintenance
- [x] /moss-side-property-maintenance
- [x] /moston-property-maintenance
- [x] /openshaw-property-maintenance
- [x] /pendlebury-property-maintenance
- [x] /prestwich-property-maintenance
- [x] /radcliffe-property-maintenance
- [x] /rusholme-property-maintenance
- [x] /sale-property-maintenance
- [x] /shaw-property-maintenance
- [x] /stretford-property-maintenance
- [x] /swinton-property-maintenance
- [x] /tottington-property-maintenance
- [x] /urmston-property-maintenance
- [x] /whalley-range-property-maintenance
- [x] /whitefield-property-maintenance
- [x] /wythenshawe-property-maintenance

Already have a town entry (10): /bolton-property-maintenance, /bury-property-maintenance, /manchester-property-maintenance, /oldham-property-maintenance, /rochdale-property-maintenance, /salford-property-maintenance, /stockport-property-maintenance, /tameside-property-maintenance, /trafford-property-maintenance, /wigan-property-maintenance

Also: the old `/landlords` and `/commercial` URLs exist in the new site. Rewrite page titles so the Home page targets "property maintenance Manchester" (the template's home leads with inspection reports; change `Home.tsx` title/H1/description), set `TOP_TOWNS` and `NAV`, and replace Swift-specific copy, the Swift company number in `Misc.tsx` and the Manchester contact details. Keep the old meta description wording about Manchester and Liverpool. After launch submit the sitemap in Search Console and compare indexed URLs with the list above.

## Town list trimmed
`towns.json` holds only the 47 Greater Manchester areas the old site covered (the template's national towns were removed: they were not served from Manchester and would read as doorway pages). Add a new area only when it is genuinely served.
