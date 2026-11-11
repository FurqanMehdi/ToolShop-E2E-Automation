# Traceability Matrix

This matrix maps all 45 test IDs listed in the current `home.spec.ts` inventory to QA-defined requirements.

| Test case ID | Linked requirement(s) | Coverage summary / review note | Priority |
|---|---|---|---|
| TC-HOME-001 | REQ-HOME-001 | Home page loads; hero heading visible | High |
| TC-HOME-002 | REQ-HOME-002 | Search input accepts text | High |
| TC-HOME-003 | REQ-HOME-003 | Matching product shown; nonmatching product absent | High |
| TC-HOME-004 | REQ-HOME-004 | Invalid search shows zero products and caption | Medium |
| TC-FILTER-001 | REQ-PRICE-001 | Price sliders visible and default values checked | High |
| TC-FILTER-002 | REQ-PRICE-002 | Minimum slider responds to ArrowRight | Medium |
| TC-FILTER-003 | REQ-PRICE-003 | Maximum slider responds to ArrowRight | Medium |
| TC-FILTER-004 | REQ-PRICE-004 | Product prices extracted/read as numeric values | Medium |
| TC-FILTER-005 | REQ-PRICE-005 | Maximum price boundary respected | High |
| TC-FILTER-006 | REQ-PRICE-006 | Minimum price boundary respected | High |
| TC-FILTER-007 | REQ-PRICE-007 | Combined 20–40 range respected | High |
| TC-FILTER-008 | REQ-PRICE-008 | Restrictive max price produces empty state | Medium |
| TC-FILTER-009 | REQ-PRICE-009 | Price range resets to defaults after reload | Low |
| TC-FILTER-010 | REQ-PRICE-010 | Minimum moved above maximum; resulting state checked | Medium |
| TC-FILTER-011 | REQ-PRICE-011 | Equal min/max price case; permissive outcome | Low |
| TC-FILTER-012 | REQ-PRICE-012 | Narrow 20–25 range; permissive outcome | Medium |
| TC-FILTER-013 | REQ-PRICE-013 | Helper rejects invalid min > max range | Low |
| TC-FILTER-014 | REQ-PRICE-006 | Minimum price boundary respected (overlap) | High |
| TC-FILTER-015 | REQ-PRICE-005 | Maximum price boundary respected (overlap) | High |
| TC-FILTER-016 | REQ-PRICE-007 | Combined 20–25 range respected (overlap) | High |
| TC-FILTER-017 | REQ-PRICE-014; REQ-PAGE-001 | Price filter applied across page one and page two | High |
| TC-FILTER-018 | REQ-PRICE-014; REQ-PAGE-002 | Price filter selection persists across pagination | Medium |
| TC-FILTER-019 | REQ-PRICE-015 | Reset restores default price range | High |
| TC-FILTER-020 | REQ-SEARCH-004; REQ-PRICE-017 | Hammer search and price range applied together | High |
| TC-FILTER-021 | REQ-PRICE-016; REQ-PRICE-015 | Reset expected to clear search and price; reset click missing | High |
| TC-FILTER-022 | REQ-SEARCH-003 | Clear search and display products | High |
| TC-FILTER-023 | REQ-SEARCH-005; REQ-PAGE-003 | Search results across pagination if next page exists | Medium |
| TC-FILTER-024 | REQ-SEARCH-006 | Changing Hammer to Screwdriver updates results | High |
| TC-SORT-001 | REQ-SORT-001 | Product names A–Z | High |
| TC-SORT-002 | REQ-SORT-002 | Product names Z–A | High |
| TC-SORT-003 | REQ-SORT-003 | Prices low to high | High |
| TC-SORT-004 | REQ-SORT-004 | Prices high to low | High |
| TC-SORT-005 | REQ-SORT-005 | CO2 A–E across pages | Medium |
| TC-SORT-006 | REQ-SORT-006 | CO2 E–A per page across pages | Medium |
| TC-SORT-007 | REQ-SORT-006 | CO2 E–A aggregated across pages | Medium |
| TC-SORT-008 | REQ-SORT-007 | Default sort dropdown value empty | Low |
| TC-SORT-009 | REQ-SORT-007 | Default product list and empty dropdown | Low |
| TC-SORT-010 | REQ-SORT-008 | Default sorting after reload | Low |
| TC-SORT-011 | REQ-SORT-008 | Selected sorting resets to default after reload | Low |
| TC-SORT-012 | REQ-SORT-009; REQ-PAGE-004 | Name sorting selection persists on next page | Medium |
| TC-SORT-013 | REQ-SORT-010; REQ-PAGE-005 | Alphabetical order on second page | Medium |
| TC-SORT-014 | REQ-SORT-009; REQ-PAGE-004 | Name sorting selection persists on second page | Medium |
| TC-SORT-015 | REQ-SORT-009; REQ-PAGE-004 | Price ascending selection persists on second page | Medium |
| TC-SORT-016 | REQ-SORT-011; REQ-PAGE-005 | Prices ascending on second page | Medium |
| TC-SORT-017 | REQ-SORT-012; REQ-PAGE-005 | Prices descending on second page | Medium |

## Coverage review

- **45/45 test IDs** from the supplied inventory are mapped.
- Pagination is represented through linked requirements rather than a separate test group.
- **TC-FILTER-021:** current implementation does not click the reset control; reset behavior is not actually exercised.
- **TC-FILTER-011 and TC-FILTER-012:** permissive assertions accept both products and no-results outcomes, weakening expected-result validation.
- **TC-FILTER-017/018:** overlapping pagination/filter coverage; distinguish result validity from control-state persistence.
- **TC-SORT-005/006/007:** overlapping CO₂ sorting coverage; per-page and aggregate assertions may be complementary.
- **TC-SORT-008/009/010/011:** related default-state/reload coverage; review for intentional distinction.
- **TC-SORT-012/014/015:** selection persistence is checked, but actual ordering on page two is not fully established by these tests.
- **TC-FILTER-023:** page-two verification is conditional on a next page being available.
- No test IDs have been invented. The separately discussed sort-change-on-page-two scenario is recorded as a proposed requirement in `sorting.md`, not counted among these 45 tests.

## Traceability status

| Measure | Result |
|---|---:|
| Home test cases mapped | 4/4 |
| Filter/search test cases mapped | 24/24 |
| Sorting test cases mapped | 17/17 |
| **Total mapped** | **45/45** |

## Important interpretation

A mapped test does not automatically prove the requirement is fully covered. Review notes identify tests whose assertions are permissive, conditional, overlapping, or incomplete. A failing test is not automatically a confirmed product defect; investigate actual behavior against an approved requirement first.
