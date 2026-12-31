# Critter Compass

[Download the signed Android app](https://github.com/Bin2hellnbak/Critter-Compass/releases/latest/download/CritterCompass.apk) · [Release notes](NOTES.md) · [APK mirror](release/CritterCompass.apk) · [Ranking checks](VALIDATION.md)

Find wildlife reported around you, from garden birds to tiny invertebrates. Android 10 or newer with an up-to-date Android System WebView. A connection is needed for the first search and uncached media. Personal, non-commercial use. Individual data and media licences apply.

## In the field

The first time you open the app, choose **Hide photos** or **Show photos** for spiders. Existing preferences survive an upgrade. Hiding photos keeps names, species information and checkmarks visible and covers other arachnids and animals that have yet to be classified. The app warns before opening an external page from a hidden species profile. Change your choice in **Settings → Spider photos**. Under **Settings → Appearance**, choose System (default), Light or Dark.

1. Choose **Use my location** or enter a UK postcode or decimal coordinates. Tap the place name to change the search radius from 1 to 20 km. A coarse location fix can require a larger radius.
2. Browse the ranked list. Swipe the group filters to see more, choose a local rarity or search by common or scientific name. The filter button also hides checked species and changes the order.
3. Tap a photograph or name for field marks where available, local reporting patterns, taxonomy, conservation listings and source links. Tap the image to zoom or swipe between licensed reference photographs.
4. Tap a speaker for a short field recording. Tap again to stop. Use **Filter and sort → With recordings only** to find animals with audio. The clips work offline. Keep the volume low around wildlife. Some background noise may remain.
5. Tap a circle to mark the species as seen. Open a bird or a species with a recording and choose **Heard** to record a call. **Sightings** remembers one entry per species with a date, area and method. Tap again to undo. Export a CSV before clearing storage or uninstalling.

## Identifying an owl

Tap **Owls** or search for “owl” or “owls”. UK searches show your local results first. If you open the owl comparison, the app checks a wider area (10 km when the chosen radius is smaller, or 20 km for a 10 km search). A wider record never contributes to local totals or local rarity. Five UK owls have offline reference photos, identification notes and recordings, even when no report is available. A guide entry is only for comparison. It does not establish local presence.

After sunset, Nearby can highlight a local owl below the first four results if there are at least two reports in one feed and recent or same-month evidence. This shortcut uses the selected area and a [solar position estimate](https://gml.noaa.gov/grad/solcalc/solareqns.PDF). The underlying ranking stays the same. Play clips quietly away from the birds. A call by itself can be ambiguous.

## How the list is built

The app asks [iNaturalist](https://www.inaturalist.org/pages/developers) for research-grade wild animal reports with open locations and positional accuracy below 250 m at 1 km or 500 m otherwise. UK-area searches also use the [NBN Atlas](https://docs.nbnatlas.org/) for accepted human and machine observations marked present, with coordinate uncertainty up to one quarter of the radius, capped at 1,500 m. Locations are rounded to 0.001 degrees. The search area is approximate. The phone never displays individual observation coordinates.

UK searches also request aggregate [eBird](https://www.gbif.org/dataset/4fa7b334-ce0d-4e88-aaae-2e0c138d049e) counts through GBIF. An approximate 32-sided circle covers the selected area. The request selects present records without flagged geospatial issues and retrieves zero individual occurrences. These are checklist locations, sometimes representing a whole walk. The bird itself can be outside the circle. Archive updates can lag. A [480-species lookup](assets/birds.js) joins selected GBIF bird keys to names checked against the British Ornithologists’ Union’s [British List](https://bou.org.uk/british-list/) (December 2026, categories A–C). Some older scientific names have been matched to updated genera. A key missing from the lookup cannot add a species from eBird. The two original feeds can still report additional species.

The baseline spans the current calendar year and the preceding four. Species are joined by scientific name with a small synonym table. Counts stay separate because the same observation can reach multiple services. Scientific splits and unmapped synonyms can cause omissions or duplicate names. iNaturalist provides records in the last 30 days, monthly histograms and a 1 km comparison. All three can contribute same-month and baseline counts. The model favours seasonal and recent evidence with smaller contributions from proximity, overall reporting and support from multiple sources. To reduce the influence of popular birdwatching sites, the model scales down checklist counts where the top-fifth threshold exceeds that of both other feeds. It gives those log counts 65% weight and a smaller bonus for agreement. Raw counts remain visible. See [the scoring code](assets/model.js).

**Common**, **Uncommon** and **Rare** refer to local reporting frequency within one animal group. The top fifth by report count, including ties, needs at least eight reports for Common. In a group with at least ten species and 100 records, species with one or two reports are Rare and the rest below Common are Uncommon. The highest supported rating wins. Thin evidence is labelled Limited. These are reporting heuristics. They cannot establish true abundance, national rarity, presence today or a personal encounter probability.

A search can cover up to 10,000 taxa per iNaturalist query and 5,000 names per NBN group. The app indicates incomplete searches and does not deliberately widen the selected area to fill an empty list. Some groups, seasons and habitats are under-recorded. Protected or obscured species may be missing. Rankings do not account for the exact habitat, time of day, weather, tide or observer effort. The latest search and most recent wider owl check can be retained offline. Previously opened details and media may also be cached.

## Data and credits

- Cornell Lab of Ornithology and contributors, [EOD – eBird Observation Dataset](https://doi.org/10.15468/aomfnb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), accessed via GBIF.org. Species keys and taxonomy from the [GBIF Backbone Taxonomy](https://www.gbif.org/dataset/d7dddbf4-2cf0-4f39-9b2a-bb099caae36c). Lookup created on 31 December 2026. Thanks to the British Ornithologists’ Union for the British List used to check names.
- UK owl call and field notes informed by the [British Trust for Ornithology](https://www.bto.org/learn/about-birds/bird-families/strigidae-owls) and [Woodland Trust](https://www.woodlandtrust.org.uk/blog/owl-call-identification). The app displays the following iNaturalist photos cropped to fit.
  - [Tawny owl](https://www.inaturalist.org/photos/451350360) and [long-eared owl](https://www.inaturalist.org/photos/133553640) by caroline legg, [CC BY](https://creativecommons.org/licenses/by/4.0/).
  - [Barn owl by Wade Tregaskis](https://www.inaturalist.org/photos/163607771), [little owl by Javisa Hun](https://www.inaturalist.org/photos/238739562) and [short-eared owl by Deborah Freeman](https://www.inaturalist.org/photos/464246803), [CC BY-NC](https://creativecommons.org/licenses/by-nc/4.0/).

- [NBN Atlas data partners](https://docs.nbnatlas.org/cite-nbn-atlas-data/) and datasets are credited dynamically in **Settings → Sources and credits** for each search. Records may have CC0, CC BY, CC BY-NC or OGL terms. [Validation sources](tests/credits.md).
- iNaturalist contributors provide observations, taxonomic names, photos and recordings. Photographs are filtered by licence and associated with the species taxon. If necessary the app checks for additional licensed research-grade images. Some species have no available licensed picture. The media belongs to its respective creators. Reference media can come from outside the search area. Details link to individual photographs. The playback panel links to the source observation and credits the recordist. The [recordings catalogue](AUDIO.md) lists all 172 edited clips with authors, source links, excerpt times and licences. Version 1.2 adds short-eared owl calls and a UK tawny owl duet to the screened collection. Species without a suitable clip have no speaker button. Some recordings are juvenile, alarm or distress calls. Calls can vary by individual, behaviour and region.
- [Eurasian magpie by Agustín Povedano](https://www.inaturalist.org/photos/119728298), [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/4.0/), displayed cropped to fit. The app uses only reviewed images for this species.
- [European robin by Arjan Haverkamp](https://commons.wikimedia.org/wiki/File:Erithacus_rubecula_-Netherlands-8.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), via iNaturalist photo 591732718. Displayed cropped to fit. Wikipedia summaries via iNaturalist, [Wikipedia contributors under CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). Original UK field tips for 32 species, informed by [The Wildlife Trusts](https://www.wildlifetrusts.org/wildlife-explorer).
- [Postcodes.io](https://postcodes.io/) provides postcode centroids. Contains OS data, Royal Mail data and National Statistics data © Crown copyright, Royal Mail copyright and database rights as applicable. Northern Ireland data © Crown copyright and database rights, Land & Property Services.
- The signed update flow is adapted from [Ridgeline](https://github.com/Bin2hellnbak/Ridgeline) and [StrataLens](https://github.com/Bin2hellnbak/StrataLens).

## Privacy and releases

GPS runs in the foreground when selected. Rounded coordinates go to iNaturalist and the NBN Atlas. GBIF receives the search boundary computed from those coordinates. Rounded coordinates may also go to Android’s geocoder to label the area. A postcode entered manually goes to Postcodes.io. Photos are fetched from iNaturalist and Amazon S3. Audio is included in the APK. GitHub receives update checks and downloads. These requests include normal network metadata such as IP addresses. Source links open externally. There is no account, analytics, advertising or background location service. The journal stays in local storage unless exported.

The app checks GitHub Releases on open. **Settings → App updates** controls checks and Wi-Fi preferences. The updater verifies file size, SHA-256, package name, increasing version code and signing certificate. You approve the installation in Android. A raw GitHub mirror is available if the release service fails.

## Build and test

Use PowerShell 7 on Windows with JDK 17, Android SDK Platform 35 and Build Tools 35.0.0. Set JAVA_HOME and ANDROID_HOME or supply the explicit paths accepted by build.ps1. There are no third-party runtime dependencies. The native Java shell hosts a local HTML interface, handles location and updates, and serves a restricted set of JSON endpoints. Use a recent Node.js for tests. The audio file contains consecutive Ogg Opus files. Each entry in assets/sounds.js records the start byte and size, the source and the species ID. For an audio change, screen the excerpt by ear, check the species and licence, update the byte ranges and add the attribution to AUDIO.md.

```powershell
node --test tests/model.test.js
./build.ps1
```

The default local folder creates a new development identity on first use. For production, pass the original private signing directory to **both** build.ps1 and package-release.ps1 with -Destination. Back up the signing material separately and never commit it. Increase both version fields in AndroidManifest.xml, update the displayed version and NOTES.md, rebuild, package, test and commit the signed release files with the source. GitHub Actions verifies the package and publishes a new versioned release if that tag is absent. The signing key is never uploaded. An unrelated key cannot update existing installations.
