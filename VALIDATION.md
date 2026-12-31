# Critter Compass 1.1 checks

## Playback and display

- Reviewed candidate recordings by ear and excluded clips with ambiguous subjects or distracting sound. The collection has 171 species, including five species of bumblebee. Selection relies on contributor and community identifications. It is possible for recordings to include other wildlife, weather or background sounds.
- Decoded every bundled clip in Chrome and checked that it contained a signal. Excerpts last 0.91 to 4.30 seconds. Played the robin and buff-tailed bumblebee through the list controls and tested playback with the network disabled. Checked the recordings filter and tap-to-stop.
- Tested the first-open prompt with and without a saved area. Checked hidden spider thumbnails, profile, external-link warning, journal and checkmarks, the settings toggle, light and dark overrides, system changes and persistence on reload. Confirmed the new magpie lead image in list and profile. Model tests check legacy cached photos and recording identity. The release test compares bundled assets with the repository files.

## Retrospective ranking test

For each 3 km search below, the first ten suggestions were compared with research-grade iNaturalist records dated within the test month. Each species counts once per search. The comparison list orders species by the greater of the two providers’ baseline counts. The app uses season, recent reports and proximity as well.

| Area | Test month | Species reported in test month | Top 10 reported | Top 10 by counts reported |
| --- | --- | ---: | ---: | ---: |
| Richmond Park | December 2025 | 54 | 9 | 7 |
| Richmond Park | June 2025 | 286 | 10 | 7 |
| Edinburgh | April 2025 | 104 | 10 | 10 |
| Brighton | September 2025 | 125 | 8 | 2 |
| Total across searches | | | 37 / 40 | 26 / 40 |

The historical iNaturalist period ends the day before the test month. NBN training data ends in the previous year to avoid including reports from the test month. No observation dated in the test month enters the ranking. Results were queried retrospectively, so some historic observations or identifications could have been added later. This checks whether species were subsequently reported somewhere in the search area. It does not test a single walk, measure the chance of a sighting, verify rarity ratings or show performance throughout the UK. The four samples share locations, species and recording biases.

Run `node tests/backtest.cjs` from the repository root for a network check using curl. The script caches responses under the ignored validation directory. Live records can change. See [NBN partners and datasets](tests/credits.md).

## Application checks

- Unit tests cover date boundaries, accuracy filters, UK record selection, aliases, repeated counts, sparse data, seasonal ranking, and media filtering and recording identity.
- Tested the packaged interface in headless Chrome at 393 × 818 and 320 × 640 with a simulated Android bridge and captured public responses for Richmond Park. Exercised the list, rare insect filter, search, saved sightings, CSV content, undo, media viewer, playback of a robin recording, local records chart, credits and reload with the network unavailable.
- Live searches exercised parkland, coastal and Highland points. A failed NBN request was retried successfully. Services can time out.
- Android SDK tools checked Java compilation, the signed APK, package metadata and ZIP alignment. Hardware location, actual permission dialogs, device audio routing and Android’s installer still need physical-device testing.
