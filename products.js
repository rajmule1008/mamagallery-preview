/* ============================================================
   PRODUCT CATALOG — artificial trees, prices in AED (VAT incl.)
   ------------------------------------------------------------
   Each tree has one or more size options. "k" is the size group:
     s = Small  (up to 90 cm)   – desks, shelves, side tables
     m = Medium (100–150 cm)    – living-room corners, offices
     l = Large  (160 cm +)      – lobbies, villas, statement spaces
   h = the exact height shown to customers.
   To change a price, edit the number after "price:" (mrp = crossed-out price).
   To remove a size, delete its { ... } entry.
   image: a URL or a path like "images/olive-tree.jpg"
   ============================================================ */
const U = (id) => `images/u/${id}.jpg`;

window.SIZES = {
  s: { name: "Small",  range: "Up to 90 cm", use: "Desks, shelves & side tables" },
  m: { name: "Medium", range: "100–150 cm",  use: "Living-room corners & offices" },
  l: { name: "Large",  range: "160 cm +",    use: "Lobbies, villas & statement spaces" },
  one: { name: "",     range: "",            use: "" }   // products without S/M/L (rugs, lanterns…)
};

/* Departments = the main menu. Trees and Pots are the focus. */
window.DEPARTMENTS = [
  { id: "trees",   name: "Artificial Trees",   blurb: "Lifelike, zero care",        image: U("1657790520920-3e6d94f9b81e"), cats: ["olive", "ficus", "palms", "bonsai", "blossom"] },
  { id: "pots",    name: "Pots & Planters",    blurb: "The perfect pair",           image: U("1588440691140-09155c1be58a"), cats: ["pots"] },
  { id: "sets",    name: "Vase & Orchid Sets", blurb: "Styled and ready",           image: "images/vase-orchid-set.jpg",     cats: ["sets"] },
  { id: "flowers", name: "Artificial Flowers", blurb: "Stems that never wilt",      image: U("1548014251-6c4f4b6055d3"),     cats: ["flowers"] },
  { id: "decor",   name: "Home Décor",         blurb: "Lanterns, rugs & candles",   image: U("1786437548087-3ff73341a247"), cats: ["decor"] }
];

window.CATEGORIES = [
  { id: "olive",   name: "Olive Trees",        blurb: "Mediterranean calm",        image: U("1657790520920-3e6d94f9b81e") },
  { id: "ficus",   name: "Ficus & Fig Trees",  blurb: "Bold, glossy leaves",       image: U("1545239705-1564e58b9e4a") },
  { id: "palms",   name: "Palms & Tropical",   blurb: "Resort vibes, zero care",   image: U("1648806098714-d20de45d4226") },
  { id: "bonsai",  name: "Bonsai Trees",       blurb: "Tiny trees, big character", image: U("1641412722397-3be359096577") },
  { id: "blossom", name: "Blossom Trees",      blurb: "Forever in bloom",          image: U("1550921082-c282cdc432d6") },
  { id: "pots",    name: "Pots & Planters",    blurb: "The perfect pair",          image: U("1588440691140-09155c1be58a") },
  { id: "sets",    name: "Vase & Orchid Sets", blurb: "Styled and ready",          image: "images/vase-orchid-set.jpg" },
  { id: "flowers", name: "Artificial Flowers", blurb: "Stems that never wilt",     image: U("1548014251-6c4f4b6055d3") },
  { id: "decor",   name: "Home Décor",         blurb: "Lanterns, rugs & candles",  image: U("1786437548087-3ff73341a247") }
];

window.PRODUCTS = [
  { id: "t01", name: "Classic Olive Tree", category: "olive", rating: 4.9, reviews: 0, tag: "Bestseller",
    image: U("1657790520920-3e6d94f9b81e"),
    sizes: [ { k: "s", h: "60 cm", price: 149, mrp: 149 }, { k: "m", h: "120 cm", price: 349, mrp: 349 }, { k: "l", h: "180 cm", price: 649, mrp: 649 } ],
    desc: "Silvery-green leaves and a natural-look trunk in a terracotta-style pot. The UAE's favourite way to bring the Mediterranean indoors." },

  { id: "t02", name: "Grand Tuscan Olive Tree", category: "olive", rating: 4.8, reviews: 0, tag: "Premium",
    image: U("1683320553264-e31acd4196e7"),
    sizes: [ { k: "m", h: "150 cm", price: 549, mrp: 549 }, { k: "l", h: "210 cm", price: 1199, mrp: 1199 } ],
    desc: "A mature, multi-branch olive with a real-wood trunk and 1,800+ leaves. Made for villa entrances, hotel lobbies and majlis corners." },

  { id: "t03", name: "Fiddle Leaf Fig", category: "ficus", rating: 4.8, reviews: 0, tag: "Bestseller",
    image: U("1545239705-1564e58b9e4a"),
    sizes: [ { k: "s", h: "70 cm", price: 129, mrp: 129 }, { k: "m", h: "120 cm", price: 329, mrp: 329 }, { k: "l", h: "170 cm", price: 599, mrp: 599 } ],
    desc: "Large violin-shaped leaves with real-touch texture and natural veining. Looks freshly watered, every day of the year." },

  { id: "t04", name: "Statement Fiddle Fig Tree", category: "ficus", rating: 4.7, reviews: 0,
    image: U("1592829848755-55d2f17574d3"),
    sizes: [ { k: "m", h: "150 cm", price: 549, mrp: 549 }, { k: "l", h: "210 cm", price: 899, mrp: 899 } ],
    desc: "A tall single-trunk fiddle fig with a sculpted canopy. One tree that instantly anchors an empty corner." },

  { id: "t05", name: "Ficus Benjamina", category: "ficus", rating: 4.7, reviews: 0,
    image: U("1609852665646-993d36a8ecea"),
    sizes: [ { k: "s", h: "90 cm", price: 179, mrp: 179 }, { k: "m", h: "150 cm", price: 399, mrp: 399 }, { k: "l", h: "200 cm", price: 749, mrp: 749 } ],
    desc: "The classic weeping fig: hundreds of small glossy leaves on gently arching branches. Light, airy and endlessly elegant." },

  { id: "t06", name: "Rubber Tree", category: "ficus", rating: 4.6, reviews: 0, tag: "New",
    image: U("1672062518782-706d6122c0e7"),
    sizes: [ { k: "s", h: "60 cm", price: 119, mrp: 119 }, { k: "m", h: "110 cm", price: 279, mrp: 279 }, { k: "l", h: "160 cm", price: 499, mrp: 499 } ],
    desc: "Deep-green, leathery leaves with a subtle sheen. A modern, architectural tree that suits minimal interiors." },

  { id: "t07", name: "Areca Bamboo Palm", category: "palms", rating: 4.8, reviews: 0, tag: "Bestseller",
    image: U("1648806098714-d20de45d4226"),
    sizes: [ { k: "s", h: "80 cm", price: 159, mrp: 159 }, { k: "m", h: "140 cm", price: 379, mrp: 379 }, { k: "l", h: "200 cm", price: 699, mrp: 699 } ],
    desc: "Lush, layered fronds on natural-look canes. Brings resort-style greenery to apartments, offices and cafés." },

  { id: "t08", name: "Bird of Paradise", category: "palms", rating: 4.7, reviews: 0,
    image: U("1607369816048-311ebd65f2ca"),
    sizes: [ { k: "m", h: "120 cm", price: 349, mrp: 349 }, { k: "l", h: "180 cm", price: 699, mrp: 699 } ],
    desc: "Big, paddle-shaped tropical leaves with realistic splits. A bold, tropical statement for high ceilings." },

  { id: "t09", name: "Dracaena Tree", category: "palms", rating: 4.6, reviews: 0,
    image: U("1585738876562-7d008f53022a"),
    sizes: [ { k: "s", h: "90 cm", price: 169, mrp: 169 }, { k: "m", h: "140 cm", price: 359, mrp: 359 }, { k: "l", h: "190 cm", price: 649, mrp: 649 } ],
    desc: "Spiky, star-burst leaf clusters on multiple stems. Graphic and modern, great beside sofas and TV units." },

  { id: "t10", name: "Yucca Tree", category: "palms", rating: 4.5, reviews: 0, tag: "New",
    image: U("1731486380883-aa06f51012e3"),
    sizes: [ { k: "m", h: "130 cm", price: 299, mrp: 299 }, { k: "l", h: "180 cm", price: 549, mrp: 549 } ],
    desc: "Desert-hardy look with sword-shaped leaves. Perfectly at home in sunny UAE living rooms, without the upkeep." },

  { id: "t11", name: "Money Tree", category: "palms", rating: 4.8, reviews: 0, tag: "Gift Pick",
    image: U("1778472259927-74bab16a5a71"),
    sizes: [ { k: "s", h: "70 cm", price: 139, mrp: 139 }, { k: "m", h: "120 cm", price: 289, mrp: 289 }, { k: "l", h: "160 cm", price: 459, mrp: 459 } ],
    desc: "Braided trunk and bright hand-shaped leaves, a symbol of prosperity. A favourite gift for new homes and shop openings." },

  { id: "t12", name: "Ficus Bonsai", category: "bonsai", rating: 4.9, reviews: 0, tag: "Bestseller",
    image: U("1641412722397-3be359096577"),
    sizes: [ { k: "s", h: "30 cm", price: 89, mrp: 89 }, { k: "s", h: "50 cm", price: 169, mrp: 169 } ],
    desc: "A sculpted bonsai with a twisting trunk in a low ceramic tray. Calm, focus and character for desks and consoles." },

  { id: "t13", name: "Juniper Bonsai", category: "bonsai", rating: 4.7, reviews: 0,
    image: U("1769362788852-36552f4a6950"),
    sizes: [ { k: "s", h: "35 cm", price: 119, mrp: 119 }, { k: "s", h: "60 cm", price: 249, mrp: 249 } ],
    desc: "Layered, cloud-pruned foliage on an aged-look trunk. A piece of living art that never needs pruning." },

  { id: "t14", name: "Pink Cherry Blossom Tree", category: "blossom", rating: 4.9, reviews: 0, tag: "Trending",
    image: U("1550921082-c282cdc432d6"),
    sizes: [ { k: "s", h: "90 cm", price: 199, mrp: 199 }, { k: "m", h: "150 cm", price: 449, mrp: 449 }, { k: "l", h: "210 cm", price: 849, mrp: 849 } ],
    desc: "Soft-pink silk blossoms on natural-look branches. Stunning for weddings, events, cafés and dreamy bedrooms." },

  /* ---------- VASE & ORCHID SETS ----------
     v01 is priced for a 40% margin (see the stakeholder proposal for the workings).
     Never put purchase costs in this file: it is public on the website. */
  { id: "v01", name: "Jute Vase & White Orchid Set", category: "sets", rating: 4.9, reviews: 0, tag: "Signature",
    image: "images/vase-orchid-set.jpg",
    sizes: [ { k: "s", h: "Small vase + 5 orchid stems", price: 169, mrp: 169 },
             { k: "m", h: "Medium vase + 5 orchid stems", price: 199, mrp: 199 },
             { k: "l", h: "Big vase + 10 orchid stems",   price: 299, mrp: 299 } ],
    desc: "Our signature set: a hand-wrapped jute bottle vase with a woven zig-zag pattern, filled with real-touch white phalaenopsis orchid stems. Boho, elegant and ready to place. Buy all three sizes for a stunning corner." },

  { id: "v02", name: "Fluted Vase & Dried Pampas", category: "sets", rating: 4.7, reviews: 0, tag: "New",
    image: U("1597385326531-bfbf6c51c800"),
    sizes: [ { k: "s", h: "20 cm vase", price: 119, mrp: 119 }, { k: "m", h: "30 cm vase", price: 169, mrp: 169 } ],
    desc: "A white ribbed ceramic vase with a soft bunch of natural pampas and bunny-tail grass. Instant warmth for shelves and consoles." },

  { id: "v03", name: "Amber Bottle & Dried Flowers", category: "sets", rating: 4.6, reviews: 0,
    image: U("1618674622469-d7fd1a22fcf8"),
    sizes: [ { k: "one", h: "28 cm", price: 89, mrp: 89 } ],
    desc: "Vintage-style amber glass bottle with a delicate dried-flower arrangement. A small touch that lifts any windowsill." },

  { id: "v04", name: "Stoneware Vase Trio", category: "sets", rating: 4.8, reviews: 0,
    image: U("1631125915902-d8abe9225ff2"),
    sizes: [ { k: "one", h: "Set of 3 · 15–25 cm", price: 179, mrp: 179 } ],
    desc: "Three hand-thrown stoneware vases in sand tones. Beautiful empty or with a few dried stems." },

  /* ---------- POTS & PLANTERS (sample prices: replace with your own) ---------- */
  { id: "p01", name: "Textured White Ceramic Pot", category: "pots", rating: 4.8, reviews: 0, tag: "Bestseller",
    image: U("1588440691140-09155c1be58a"),
    sizes: [ { k: "s", h: "Ø 15 cm", price: 59, mrp: 59 }, { k: "m", h: "Ø 25 cm", price: 99, mrp: 99 }, { k: "l", h: "Ø 35 cm", price: 169, mrp: 169 } ],
    desc: "Crisp white glazed ceramic with a raised diamond texture. Fits our small and medium trees perfectly." },

  { id: "p02", name: "Stone-Finish Floor Planter", category: "pots", rating: 4.9, reviews: 0, tag: "Premium",
    image: U("1771871028053-750ba7b1b0a0"),
    sizes: [ { k: "m", h: "60 cm tall", price: 249, mrp: 249 }, { k: "l", h: "80 cm tall", price: 399, mrp: 399 } ],
    desc: "Tall, lightweight fibre-stone planter in a warm sand finish. Made for large trees at villa entrances and lobbies. Sold individually." },

  { id: "p03", name: "Rose Gold Metal Planter", category: "pots", rating: 4.7, reviews: 0,
    image: U("1547517023-7ca0c162f816"),
    sizes: [ { k: "s", h: "Ø 14 cm", price: 79, mrp: 79 }, { k: "m", h: "Ø 22 cm", price: 129, mrp: 129 }, { k: "l", h: "Ø 30 cm", price: 199, mrp: 199 } ],
    desc: "Polished rose-gold metal planter that adds a touch of luxury to bonsai and small trees." },

  { id: "p04", name: "Seagrass Belly Basket", category: "pots", rating: 4.8, reviews: 0, tag: "New",
    image: U("1598240222493-a04af3394ae9"),
    sizes: [ { k: "s", h: "Ø 20 cm", price: 69, mrp: 69 }, { k: "m", h: "Ø 30 cm", price: 119, mrp: 119 }, { k: "l", h: "Ø 40 cm", price: 179, mrp: 179 } ],
    desc: "Hand-woven natural seagrass basket. Slip any nursery pot inside for an instant boho look." },

  { id: "p05", name: "Striped Jute Basket Planter", category: "pots", rating: 4.7, reviews: 0,
    image: U("1616961108833-b8e10d5dc2be"),
    sizes: [ { k: "s", h: "Ø 18 cm", price: 59, mrp: 59 }, { k: "m", h: "Ø 26 cm", price: 99, mrp: 99 }, { k: "l", h: "Ø 34 cm", price: 149, mrp: 149 } ],
    desc: "Natural jute with navy stripes. Matches our jute vase sets for a coordinated look." },

  { id: "p06", name: "Matte Cream Ceramic Pot", category: "pots", rating: 4.6, reviews: 0,
    image: U("1731486744843-c7ecce11a707"),
    sizes: [ { k: "s", h: "Ø 15 cm", price: 49, mrp: 49 }, { k: "m", h: "Ø 25 cm", price: 89, mrp: 89 }, { k: "l", h: "Ø 35 cm", price: 149, mrp: 149 } ],
    desc: "Soft matte cream glaze with gently rounded sides. Calm, minimal and easy to style." },

  { id: "p07", name: "Round White Planter", category: "pots", rating: 4.6, reviews: 0,
    image: U("1588495713371-29b091c0343f"),
    sizes: [ { k: "s", h: "Ø 16 cm", price: 55, mrp: 55 }, { k: "m", h: "Ø 26 cm", price: 95, mrp: 95 }, { k: "l", h: "Ø 36 cm", price: 159, mrp: 159 } ],
    desc: "A modern sphere-shaped white planter. Looks beautiful with palms and fiddle figs." },

  /* ---------- ARTIFICIAL FLOWERS (sample prices) ---------- */
  { id: "f01", name: "White Orchid Stems", category: "flowers", rating: 4.9, reviews: 0, tag: "Bestseller",
    image: U("1548014251-6c4f4b6055d3"),
    sizes: [ { k: "one", h: "Pack of 5", price: 79, mrp: 79 }, { k: "one", h: "Pack of 10", price: 139, mrp: 139 } ],
    desc: "Real-touch white phalaenopsis orchid stems, 75 cm. The same stems used in our signature vase sets." },

  { id: "f02", name: "Pampas Grass Bunch", category: "flowers", rating: 4.7, reviews: 0,
    image: U("1578500523703-2201d5f03bcb"),
    sizes: [ { k: "one", h: "10 stems · 80 cm", price: 69, mrp: 69 } ],
    desc: "Fluffy natural pampas plumes for tall vases and boho corners." },

  { id: "f03", name: "Dried Flower Bouquet", category: "flowers", rating: 4.7, reviews: 0,
    image: U("1713191352960-911f277876a7"),
    sizes: [ { k: "one", h: "45 cm", price: 129, mrp: 129 } ],
    desc: "A soft mix of dried and preserved blooms in blush, cream and sage. Lasts for years." },

  { id: "f04", name: "Silver Eucalyptus Stems", category: "flowers", rating: 4.6, reviews: 0,
    image: U("1634304387923-6d9abd60da69"),
    sizes: [ { k: "one", h: "Pack of 6 · 60 cm", price: 59, mrp: 59 } ],
    desc: "Lifelike silver-dollar eucalyptus with soft sage leaves. Mix with orchids or use alone." },

  /* ---------- HOME DÉCOR (sample prices) ---------- */
  { id: "d01", name: "Moroccan Metal Lantern", category: "decor", rating: 4.8, reviews: 0, tag: "Ramadan Pick",
    image: U("1786437548087-3ff73341a247"),
    sizes: [ { k: "one", h: "40 cm", price: 129, mrp: 129 }, { k: "one", h: "60 cm", price: 199, mrp: 199 } ],
    desc: "Hand-cut metal lantern with frosted glass. Gorgeous for Ramadan, Eid and everyday evenings." },

  { id: "d02", name: "Gold Filigree Lantern", category: "decor", rating: 4.8, reviews: 0,
    image: U("1779599790541-2f50889661ed"),
    sizes: [ { k: "one", h: "50 cm", price: 179, mrp: 179 } ],
    desc: "Ornate gold filigree that casts beautiful patterned light. Use with candles or the included LED." },

  { id: "d03", name: "Round Jute Rug", category: "decor", rating: 4.7, reviews: 0,
    image: U("1759722666813-5b972f5c4625"),
    sizes: [ { k: "one", h: "Ø 90 cm", price: 149, mrp: 149 }, { k: "one", h: "Ø 120 cm", price: 229, mrp: 229 } ],
    desc: "Hand-braided natural jute. The perfect base under a tree, stool or vase arrangement." },

  { id: "d04", name: "Macramé Wall Hanging", category: "decor", rating: 4.6, reviews: 0,
    image: U("1632761644913-0da6105863cb"),
    sizes: [ { k: "one", h: "50 × 90 cm", price: 119, mrp: 119 } ],
    desc: "Hand-knotted cotton on a wooden rod. Soft texture for bedrooms and living rooms." },

  { id: "d05", name: "Scented Candle Trio", category: "decor", rating: 4.8, reviews: 0,
    image: U("1643122966676-29e8597257f7"),
    sizes: [ { k: "one", h: "Oud · Rose · Vanilla", price: 99, mrp: 99 } ],
    desc: "Three soy candles in glass jars with copper lids. Oud, rose and vanilla, 35 hours each." },

  { id: "d06", name: "Pillar Candle Set", category: "decor", rating: 4.6, reviews: 0,
    image: U("1613068431228-8cb6a1e92573"),
    sizes: [ { k: "one", h: "Set of 3", price: 89, mrp: 89 } ],
    desc: "Unscented ivory pillar candles in three heights for a warm, slow glow." },

  { id: "d07", name: "Marble & Gold Décor Tray", category: "decor", rating: 4.7, reviews: 0,
    image: U("1772459125358-e587337c4a92"),
    sizes: [ { k: "one", h: "40 × 25 cm", price: 139, mrp: 139 } ],
    desc: "White marble-effect tray with gold handles. Style it with candles, a bonsai or a small vase." }
];

window.DEPT_OF = (cat) => (window.DEPARTMENTS.find((d) => d.cats.includes(cat)) || {}).id;

/* Real customer reviews only. Add them here as you receive them, e.g.
   { name: "Fatima A.", city: "Dubai", text: "Beautiful olive tree, fast delivery." },
   The reviews section on the home page stays hidden while this list is empty. */
window.TESTIMONIALS = [];
