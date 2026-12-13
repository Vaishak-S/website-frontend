# Media used by the site

Naming: `photo-*` = photographs, `still-*` = frames taken from the night film,
`video-*` = video files, `configurator-bike-*` = studio side profile used in the configurator (all on one 1920x905 canvas, aligned by wheelbase),
`accessory-*` = accessory product images.
`-sm` = 960 px wide version of the same photo (used on smaller screens via srcset).

| File | What it shows | Where it's used |
|---|---|---|
| `video-hero-loop-night-closeups.mp4` | 9 s muted loop: headlight, tank, front close-ups at night | Overview hero (background) |
| `video-full-film-night-ride.mp4` | Full night-ride film (end card trimmed) | Overview "Watch the film" |
| `audio-exhaust-stock.mp3` / `audio-exhaust-akrapovic.mp3` | Engine start-up and revs with each exhaust, loudness-matched to −17 LUFS (sources in `audio/exhaust/`) | Feel the sound section (Race Kit page) |
| `photo-neon-wall-two-bikes-night` | Two bikes in front of a neon-lit wall | Hero poster, Game On background, Accessories hero, Customize tile |
| `photo-racetrack-two-bikes-cornering` | Two bikes leaning through a track corner | Carousel: Engine; news card |
| `photo-racetrack-knee-down-yellow` | Yellow bike, rider knee-down on track | Carousel: Chassis; In Detail "Perfect balance"; news card |
| `photo-mountain-road-black-bike` | Black bike riding a mountain road | Carousel: Value; In Detail hero |
| `photo-night-bridge-riding` | Rider crossing a lit bridge at night | Carousel: A2; news card |
| `photo-side-profile-street-owner` | Side-on owner photo | Not currently used |
| `still-tft-dashboard` | TFT/LCD instrument close-up | Carousel: Technology; details gallery; In Detail |
| `still-led-headlights-closeup` | Twin LED headlights | Details gallery; In Detail "Comfort & control" |
| `still-fuel-tank-closeup` | Sculpted fuel tank | Details gallery |
| `still-city-plaza-night` | Bike parked in a neon plaza | Details gallery; Akrapovič section; Hear It background |
| `still-canyon-road-riding` | Riding along a canyon road | In Detail "Triple advantage"; Find a Dealer tile |
| `still-title-card` | Film title frame | Film poster |
| `configurator-bike-satin-graphite` / `-carnival-red` / `-cosmic-yellow` | Studio side profile in each paint scheme | Configurator, price card, range card, In Detail, build page |
| `configurator-bike-{satin-graphite,carnival-red,cosmic-yellow}-akrapovic-racing-line` | Bike fitted with the Akrapovič Racing Line, one per colour | Configurator when the **Race Kit** is selected, Race Kit page, Akrapovič section, Hear It |
| `accessory-akrapovic-racing-line-titanium` | Product shot: Akrapovič Racing Line system on its own | Accessory card (Performance), configurator accessory list, Race Kit item list |
| `accessory-quickshifter` | Product shot: up & down quickshifter (boxed) | Accessory card (Performance), configurator accessory list, Race Kit item list |
| `accessory-seat-cowl` | Product shot: gloss-black pillion seat cowl | Accessory card (Styling), configurator accessory list, Race Kit item list |
| `accessory-heated-grips` | Product shot: heated grips with switch and loom | Accessory card (Comfort), configurator accessory list |
| `accessory-tank-bag` | Product shot: sport tank bag | Accessory card (Luggage), configurator accessory list |
| `accessory-tail-pack` | Product shot: tail pack | Accessory card (Luggage), configurator accessory list |

Originals are in `TRIUMPH-moto/images/original-*`. Photography and film belong to their owners; private demo use only.

Accessories are shown as the item only: give each one a product image (`image` in `backend/app/seed_data.py`).
Only packs (the Race Kit) carry `fitted_images`, i.e. bike photos with the kit fitted, one per colour.
To add images: put PNGs in `images/`, add bike shots to `JOBS` in `scripts/prepare_bike_images.py` and product shots
via `product(...)`, run the script, then reference the output files in `seed_data.py`.
