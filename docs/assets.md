# Website assets

The built-in image generation tool created the coastal hero, inventory and dealership banners, appraisal photo, collection cover, crossover and
showroom detail views on 2026-12-26. It created the other cover photos on 2026-12-11. The vehicles are
generic illustrations. Only the dealership supplies photos for published listings.
Replace the hero with an owned or licensed brand photograph before customer launch. The production
router excludes sample listings. Showroom photos stay with the development route and the image
prompts live outside the public directory. The build includes only the five website photos below.

| Saved asset                                                                  | Dimensions  | Usage                               |
| ---------------------------------------------------------------------------- | ----------- | ----------------------------------- |
| [hero-coast.webp](../public/images/hero-coast.webp)                          | 1774 × 887  | Homepage and showroom hero          |
| [inventory.webp](../public/images/inventory.webp)                            | 1774 × 887  | Connected inventory banner          |
| [dealerships.webp](../public/images/dealerships.webp)                        | 1774 × 887  | Directory and dealership profiles   |
| [appraisal.webp](../public/images/appraisal.webp)                            | 1774 × 887  | Homepage, showroom and selling page |
| [collection-cover.webp](../public/images/collection-cover.webp)              | 1774 × 887  | Empty or unavailable collections    |
| [sample-crossover.webp](../src/app/development/images/sample-crossover.webp) | 1536 × 1024 | Local sample crossover              |
| [hero-suv.webp](../src/app/development/images/hero-suv.webp)                 | 1536 × 1024 | Local sample SUV                    |
| [sample-hatchback.webp](../src/app/development/images/sample-hatchback.webp) | 768 × 512   | Local sample hatchback              |
| [sample-sedan.webp](../src/app/development/images/sample-sedan.webp)         | 768 × 512   | Local sample sedan                  |

The tool returned PNGs. FFmpeg converted them to WebP (quality 90 for the hero, 84 for the collection cover, 86 for the crossover, inventory banner and appraisal, 82 for the SUV, and 80 for the other two cards).
The cover photos used text prompts. The additional gallery views reference those covers.

## Showroom galleries

Each local gallery opens on the same image as its card. The [gallery files](../src/app/development/images/showroom)
include four additional views per vehicle. Each generated contact sheet uses its vehicle’s cover
as a reference. FFmpeg extracted the four 762 × 508 views and encoded them as WebP at quality 85.
These are fictional cars. Fine trim details can vary between angles.

[Exact prompts, source references, timestamps and file names](../src/app/development/images/showroom/prompts.json)

| Vehicle           | Rear                                                               | Cockpit                                                                  | Wheel                                                                | Seats                                                                |
| ----------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Everyday SUV      | [rear](../src/app/development/images/showroom/suv-rear.webp)       | [cockpit](../src/app/development/images/showroom/suv-cockpit.webp)       | [wheel](../src/app/development/images/showroom/suv-wheel.webp)       | [seats](../src/app/development/images/showroom/suv-seats.webp)       |
| City hatchback    | [rear](../src/app/development/images/showroom/hatchback-rear.webp) | [cockpit](../src/app/development/images/showroom/hatchback-cockpit.webp) | [wheel](../src/app/development/images/showroom/hatchback-wheel.webp) | [seats](../src/app/development/images/showroom/hatchback-seats.webp) |
| Touring sedan     | [rear](../src/app/development/images/showroom/sedan-rear.webp)     | [cockpit](../src/app/development/images/showroom/sedan-cockpit.webp)     | [wheel](../src/app/development/images/showroom/sedan-wheel.webp)     | [seats](../src/app/development/images/showroom/sedan-seats.webp)     |
| Compact crossover | [rear](../src/app/development/images/showroom/crossover-rear.webp) | [cockpit](../src/app/development/images/showroom/crossover-cockpit.webp) | [wheel](../src/app/development/images/showroom/crossover-wheel.webp) | [seats](../src/app/development/images/showroom/crossover-seats.webp) |

## Exact generation prompts

### Coastal hero

[Exact generation prompt and timestamp](images/hero-coast.webp.json)

### Inventory banner

The coastal hero served as the reference for the headlight detail. Set `SITE.inventoryImage`
to change the banner. Keep the focal point in the right half of the frame.
[Exact generation prompt, reference and timestamp](images/inventory.webp.json)

### Dealership banner

The fictional coastal showroom illustrates the directory and individual profiles.
FFmpeg converted the generated PNG to WebP at quality 87. Replace it through
`SITE.dealerships.image`. The public profiles supply the actual logos.
[Exact generation prompt and timestamp](images/dealerships.webp.json)

### Appraisal photo

The coastal hero served as the reference for the rear view of the silver coupe.
`SITE.sell.image` controls the selling page banner. Its layout mirrors this rear view to
put the vehicle on the right. Remove the horizontal flip in `sell.module.css` for branded
photographs with text or directional markings.
[Exact generation prompt, reference and timestamp](images/appraisal.webp.json)

### Covered car

[Exact generation prompt and timestamp](images/collection-cover.webp.json)

### Crossover

[Exact generation prompt and timestamp](../src/app/development/images/sample-crossover.webp.json)

### Showroom SUV

Create a photorealistic editorial automotive photograph to be used as a neutral dealership website hero asset, not a website mockup. Wide landscape 1536 by 1024 composition. A single elegant silver-gray contemporary midsize SUV with no visible brand badges or logos, shown in front three-quarter view, parked facing slightly left on a pale warm-gray concrete courtyard. Quiet modern architecture with pale limestone planes and a deep recessed doorway behind, a single soft olive tree shadow across the background, overcast daylight with carefully controlled natural reflections. Vehicle occupies the lower middle and right two-thirds of the image, enough breathing room above and beside it for responsive cropping, all wheels entirely visible. Premium real automotive photography, restrained neutral palette, crisp detail and realistic proportions, no people, no signage, no text, no watermark, no racing graphics, no invented dealership branding. This is decorative concept imagery, not an actual inventory vehicle.

### Hatchback

Photorealistic automotive editorial photograph, landscape 1536x1024. One generic contemporary compact hatchback in deep slate blue, no badges or logos, front three-quarter view facing left, all wheels visible. Parked on pale concrete outside understated white architecture, softly lit overcast day. The entire vehicle comfortably framed with margin on all sides. Clean professional dealership product photography, natural reflections, realistic proportions. No people, no words, no watermark, no dealership signs. Neutral reusable sample vehicle illustration for a labelled local website demonstration, not real inventory.

### Sedan

Photorealistic automotive editorial photograph, landscape 1536x1024. One generic elegant contemporary four-door sedan in pearl white, no badges or logos, front three-quarter view facing left, all wheels visible. Parked on a pale concrete plaza beside a warm gray architectural wall with soft trees in the far background. Soft daylight, fine realistic reflections and proportions. Entire vehicle comfortably framed with margin on all sides, consistent clean professional automotive product photography. No people, no words, no watermark, no dealership signs. Neutral reusable sample vehicle illustration for a labelled local website demonstration, not real inventory.

## Typography

Manrope Latin variable WOFF2 is self-hosted in
[public/fonts/manrope-latin-variable.woff2](../public/fonts/manrope-latin-variable.woff2).
Source: [Fontsource variable Manrope 5.2.8](https://cdn.jsdelivr.net/npm/@fontsource-variable/manrope@5.2.8/files/manrope-latin-wght-normal.woff2).
It is distributed under the SIL Open Font License 1.1; retain
[OFL-Manrope.txt](../public/fonts/OFL-Manrope.txt) when redistributing it.
The license was obtained from [Google Fonts](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt).
The site makes no runtime request to a font or image CDN.
