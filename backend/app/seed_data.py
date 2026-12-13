"""Seed data for the TRIUNPH Motorcycles demo catalogue.

The motorcycle specs and ex-showroom price describe the real Triumph Daytona 660
(public figures). The Akrapovic exhaust uses the retailer listing at slickshop.in.
All other accessory prices are indicative sample values for the demo.
"""

MODELS = [
    {
        "slug": "daytona-660",
        "name": "Daytona 660",
        "year": 2025,
        "category": "sport",
        "base_price": 988400,
        "tagline": "Dynamic DNA with fresh attitude.",
        "summary": (
            "Agile, intuitive sports handling with all-day comfort and a thrilling "
            "three-cylinder engine. Balanced, exciting and ready for any road."
        ),
        "specs": {
            "Engine": {
                "Type": "Liquid-cooled, 12 valve, DOHC, inline 3-cylinder",
                "Capacity": "660 cc",
                "Bore / Stroke": "74.04 mm / 51.1 mm",
                "Maximum Power": "95 PS / 70 kW @ 11,250 rpm",
                "Maximum Torque": "69 Nm @ 8,250 rpm",
                "Fuel System": "Multipoint sequential electronic fuel injection, ride-by-wire",
                "Exhaust": "Stainless steel 3-into-1 header, single underslung silencer",
                "Final Drive": "X-ring chain",
                "Clutch": "Wet, multi-plate, slip & assist",
                "Gearbox": "6 speed",
            },
            "Chassis": {
                "Frame": "Tubular steel perimeter",
                "Swingarm": "Twin-sided, fabricated steel",
                "Front Wheel": "Cast aluminium, 17 x 3.5 in",
                "Rear Wheel": "Cast aluminium, 17 x 5.5 in",
                "Front Tyre": "120/70 ZR17",
                "Rear Tyre": "180/55 ZR17",
                "Front Suspension": "41 mm upside-down separate function big piston forks, 110 mm travel",
                "Rear Suspension": "Monoshock with preload adjustment, 130 mm travel",
                "Front Brakes": "Twin 310 mm floating discs, 4-piston radial calipers, ABS",
                "Rear Brakes": "Single 220 mm disc, single-piston sliding caliper, ABS",
            },
            "Dimensions & Weights": {
                "Seat Height": "810 mm",
                "Wheelbase": "1,425 mm",
                "Rake": "23.8 deg",
                "Trail": "97 mm",
                "Wet Weight": "201 kg",
                "Fuel Tank Capacity": "14 L",
            },
            "Technology": {
                "Riding Modes": "Sport, Road, Rain",
                "Traction Control": "Switchable",
                "Instruments": "TFT colour display with LCD panel",
                "Lighting": "Full LED with signature DRL",
                "Connectivity": "Optional connectivity module",
            },
        },
    }
]

COLOURS = [
    {"slug": "satin-graphite", "name": "Satin Graphite", "primary": "#5f646b", "secondary": "#1a1c20", "accent": "#c6e03a", "price_delta": 0},
    {"slug": "carnival-red", "name": "Carnival Red", "primary": "#a5121f", "secondary": "#121418", "accent": "#f2f2f2", "price_delta": 0},
    {"slug": "cosmic-yellow", "name": "Cosmic Yellow", "primary": "#f2b31b", "secondary": "#141414", "accent": "#d0202e", "price_delta": 0},
]

# category, slug, name, price, extras
ACCESSORIES = [
    # PERFORMANCE (details from https://slickshop.in/product/akrapovic-racing-line-titanium-exhaust-daytona-660/)
    {
        "slug": "akrapovic-racing-line-titanium",
        "name": "Akrapovič Racing Line (Titanium) Full System",
        "category": "PERFORMANCE",
        "price": 168369,
        "mrp": 225654,
        "brand": "Akrapovič",
        "part_number": "S-T6R2-CQTBL_P-HF1593",
        "featured": True,
        "aftermarket": True,
        "indicative": False,
        "visual": "exhaust_akrapovic",
        "image": "accessory-akrapovic-racing-line-titanium.webp",
        "replaces": "Stock exhaust system (headers, link pipe and silencer)",
        "compatibility": "Triumph Daytona 660 (2024–2026)",
        "availability": "In stock",
        "description": (
            "Full-system titanium exhaust for performance and sound. Black-coated titanium outer sleeve with "
            "stainless-steel components, specially engineered bushes and flanges, and hydroformed oval-to-cylindrical "
            "tapered headers. Plug-and-play: no remapping needed."
        ),
        "highlights": [
            "3.3 kg (41%) lighter than stock",
            "+2.6 kW (3.5 hp) and +2.5 Nm at 10,000 rpm (Akrapovič dyno vs stock)",
            "Specially tuned resonator in the link pipe for a deeper sound",
            "Plug-and-play, mounting kit P-HF1593 included",
        ],
        "specs": {
            "Type": "Full system (Racing Line)",
            "Outer sleeve": "Titanium, black coated",
            "Headers": "Stainless steel, hydroformed oval-to-cylindrical taper",
            "Weight saving": "3.3 kg (41%) vs stock",
            "Power gain": "+2.6 kW (3.5 hp) @ 10,000 rpm",
            "Torque gain": "+2.5 Nm @ 10,000 rpm",
            "Sound": "Tuned resonator in link pipe",
            "Installation": "Plug-and-play, no remap",
            "Mounting kit": "P-HF1593 (included)",
            "Belly pan": "Compatible with Triumph belly pan",
            "Paddock stand bobbins": "Not compatible",
            "Optional extra": "Black-coated stainless-steel heat shield",
            "Compatibility": "Triumph Daytona 660 (2024–2026)",
        },
        "warning": "Does not meet emission requirements for street or highway use. For racing tracks and closed courses only.",
        "source_url": "https://slickshop.in/product/akrapovic-racing-line-titanium-exhaust-daytona-660/",
    },
    {"slug": "quickshifter", "name": "Up & Down Quickshifter", "category": "PERFORMANCE", "price": 38500, "visual": None,
     "image": "accessory-quickshifter.webp",
     "description": "Clutchless up and down shifts for seamless acceleration and smoother downshifts."},
    # LUGGAGE
    {"slug": "tank-bag", "name": "Sport Tank Bag", "category": "LUGGAGE", "price": 14500, "visual": "tank_bag",
     "image": "accessory-tank-bag.webp",
     "description": "Quick-release 5 L tank bag with touch-screen phone window."},
    {"slug": "tail-pack", "name": "Tail Pack", "category": "LUGGAGE", "price": 12900, "visual": "tail_pack",
     "image": "accessory-tail-pack.webp",
     "description": "Expandable 7–11 L tail pack with rain cover."},
    # COMFORT
    {"slug": "heated-grips", "name": "Heated Grips", "category": "COMFORT", "price": 21900, "visual": None,
     "image": "accessory-heated-grips.webp",
     "description": "Three heat settings, controlled from the switchgear."},
    {"slug": "comfort-seat", "name": "Comfort Rider Seat", "category": "COMFORT", "price": 18500, "visual": None,
     "description": "Thicker foam and grippy cover for longer days in the saddle."},
    # ELECTRICAL
    {"slug": "usb-charger", "name": "USB-C Charging Socket", "category": "ELECTRICAL", "price": 4200, "visual": None, "description": "Fast-charge USB-C socket under the rider seat."},
    {"slug": "tpms", "name": "Tyre Pressure Monitoring System", "category": "ELECTRICAL", "price": 16800, "visual": None, "description": "Live tyre pressures shown on the TFT display."},
    {"slug": "led-indicators", "name": "LED Indicators (Pair)", "category": "ELECTRICAL", "price": 9800, "visual": "led_indicators", "description": "Compact smoked LED indicators."},
    {"slug": "connectivity-module", "name": "Connectivity Module", "category": "ELECTRICAL", "price": 19900, "visual": None, "description": "Turn-by-turn navigation, phone and music control."},
    {"slug": "phone-mount", "name": "Phone Mount", "category": "ELECTRICAL", "price": 6500, "visual": None, "description": "Vibration-damped mount for the top yoke."},
    {"slug": "auxiliary-socket", "name": "Auxiliary Power Socket", "category": "ELECTRICAL", "price": 3900, "visual": None, "description": "12 V socket for heated clothing and chargers."},
    {"slug": "cruise-control", "name": "Cruise Control", "category": "ELECTRICAL", "price": 24900, "visual": None, "description": "Electronic cruise control for long highway runs."},
    {"slug": "alarm-immobiliser", "name": "Alarm & Immobiliser", "category": "ELECTRICAL", "price": 26500, "visual": None, "description": "Motion-sensing alarm with immobiliser."},
    # PROTECTION
    {"slug": "frame-protectors", "name": "Frame Protectors", "category": "PROTECTION", "price": 11200, "visual": "frame_protectors", "description": "Machined crash bobbins for the frame."},
    {"slug": "fork-protectors", "name": "Fork Protectors", "category": "PROTECTION", "price": 7900, "visual": "fork_protectors", "description": "Low-profile slider caps for the fork legs."},
    {"slug": "tank-pad", "name": "Tank Pad", "category": "PROTECTION", "price": 3900, "visual": "tank_pad", "description": "Clear-coated pad protecting the tank finish."},
    {"slug": "radiator-guard", "name": "Radiator Guard", "category": "PROTECTION", "price": 8900, "visual": None, "description": "Stainless mesh guard against stones."},
    {"slug": "belly-pan", "name": "Belly Pan", "category": "PROTECTION", "price": 23500, "visual": "belly_pan", "description": "Colour-matched lower fairing that also protects the sump."},
    {"slug": "knee-grips", "name": "Tank Knee Grips", "category": "PROTECTION", "price": 4900, "visual": None, "description": "Grippy side pads for better lower-body support."},
    # STYLING
    {"slug": "seat-cowl", "name": "Pillion Seat Cowl", "category": "STYLING", "price": 14900, "visual": "seat_cowl", "featured": True,
     "image": "accessory-seat-cowl.webp", "description": "Gloss-black cowl that replaces the pillion seat for a racing single-seat look."},
    {"slug": "tinted-screen", "name": "Dark Tinted Screen", "category": "STYLING", "price": 8600, "visual": "tinted_screen", "description": "Smoked screen for a sharper profile."},
    {"slug": "billet-mirrors", "name": "Machined Bar-End Mirrors", "category": "STYLING", "price": 16900, "visual": None, "description": "Precision-machined aluminium bar-end mirrors."},
    {"slug": "tail-tidy", "name": "Tail Tidy", "category": "STYLING", "price": 9400, "visual": "tail_tidy", "description": "Shortens the rear for a cleaner tail."},
    {"slug": "reservoir-caps", "name": "Machined Reservoir Caps", "category": "STYLING", "price": 5200, "visual": None, "description": "Anodised brake and clutch reservoir caps."},
    # SECURITY
    {"slug": "disc-lock", "name": "Disc Lock", "category": "SECURITY", "price": 6900, "visual": None, "description": "Hardened disc lock with reminder cable."},
    {"slug": "security-chain", "name": "Security Chain & Lock", "category": "SECURITY", "price": 12500, "visual": None, "description": "1.2 m hardened chain with padlock."},
    {"slug": "tracker", "name": "GPS Tracker", "category": "SECURITY", "price": 15900, "visual": None, "description": "Live location tracking with app alerts."},
    # GARAGE
    {"slug": "paddock-stand", "name": "Rear Paddock Stand", "category": "GARAGE", "price": 17500, "visual": None, "description": "Lifts the rear wheel for chain care and storage."},
    {"slug": "indoor-cover", "name": "Indoor Bike Cover", "category": "GARAGE", "price": 8900, "visual": None, "description": "Breathable, soft-lined dust cover."},
    {"slug": "battery-charger", "name": "Battery Optimiser", "category": "GARAGE", "price": 7800, "visual": None, "description": "Smart charger to keep the battery topped up."},
    {"slug": "cleaning-kit", "name": "Care & Cleaning Kit", "category": "GARAGE", "price": 4500, "visual": None, "description": "Wash, polish and chain lube in one kit."},
]

PACKS = [
    {
        "slug": "race-kit",
        "name": "Race Kit",
        "description": (
            "The track-ready Daytona: Akrapovič Racing Line titanium full system, up & down quickshifter "
            "and gloss-black pillion seat cowl."
        ),
        "accessory_slugs": ["akrapovic-racing-line-titanium", "quickshifter", "seat-cowl"],
        "discount_pct": 5,
        "featured": True,
        # bike shown with the kit fitted, per paint scheme (photos show the Akrapovič system)
        "fitted_images": {
            "satin-graphite": "configurator-bike-satin-graphite-akrapovic-racing-line.webp",
            "carnival-red": "configurator-bike-carnival-red-akrapovic-racing-line.webp",
            "cosmic-yellow": "configurator-bike-cosmic-yellow-akrapovic-racing-line.webp",
        },
    },
    {
        "slug": "protection-pack",
        "name": "Protection Pack",
        "description": "Frame protectors, fork protectors, tank pad and radiator guard.",
        "accessory_slugs": ["frame-protectors", "fork-protectors", "tank-pad", "radiator-guard"],
        "discount_pct": 5,
    },
    {
        "slug": "touring-pack",
        "name": "Sport Touring Pack",
        "description": "Tank bag, tail pack, heated grips and USB-C charging for longer days out.",
        "accessory_slugs": ["tank-bag", "tail-pack", "heated-grips", "usb-charger"],
        "discount_pct": 5,
    },
]
