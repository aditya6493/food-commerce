import { HERO_BIRYANI_ALT, HERO_BIRYANI_IMAGE } from "./dish-images"
import type { Category, Dish, Allergen, DietaryTag } from "./types"

const r = (rupees: number) => rupees * 100

const ACCENTS = [
  "#e8967a",
  "#bcd38f",
  "#eba9b9",
  "#a9c2d3",
  "#ecc074",
  "#f1cf74",
  "#d3b493",
  "#b9c7a1",
  "#f2b98a",
  "#cdd79f",
  "#e6c77e",
  "#d99ba6",
]

let accentIdx = 0
let position = 0

function slug(part: string) {
  return part
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

type DishOpts = {
  tagline?: string
  description?: string
  imageUrl?: string | null
  dietary?: DietaryTag[]
  allergens?: Allergen[]
  featured?: boolean
  inShowcase?: boolean
  available?: boolean
}

function items(
  categoryId: string,
  rows: [name: string, priceInr: number][],
  defaults: DishOpts = {},
): Dish[] {
  return rows.map(([name, priceInr]) => dish(categoryId, name, priceInr, defaults))
}

function dish(categoryId: string, name: string, priceInr: number, extra: DishOpts = {}): Dish {
  const accent = ACCENTS[accentIdx++ % ACCENTS.length]
  const pos = position++
  return {
    id: `dish-${slug(name)}`,
    categoryId,
    name,
    tagline: extra.tagline ?? "",
    description: extra.description ?? "",
    priceCents: r(priceInr),
    imageUrl: extra.imageUrl ?? null,
    imageAlt: name,
    ingredients: [],
    allergens: extra.allergens ?? [],
    dietary: extra.dietary ?? [],
    accent,
    available: extra.available ?? true,
    featured: extra.featured ?? false,
    inShowcase: extra.inShowcase ?? false,
    position: pos,
  }
}

export const ismailCategories: Category[] = [
  { id: "cat-veg-biryani", name: "Biryani (Veg)", note: "Veg menu", position: 0 },
  { id: "cat-tandoori-veg", name: "Starters — Tandoori Veg", note: "Veg menu", position: 1 },
  { id: "cat-curries-veg", name: "Indian Curries (Veg)", note: "Veg menu", position: 2 },
  { id: "cat-indian-bread", name: "Indian Bread", note: "Veg menu", position: 3 },
  { id: "cat-noodles-veg", name: "Chinese Noodles (Veg)", note: "Veg menu", position: 4 },
  { id: "cat-rice-veg", name: "Chinese Rice (Veg)", note: "Veg menu", position: 5 },
  { id: "cat-rice-accompaniments", name: "Rice & Accompaniments", note: "Veg menu", position: 6 },
  { id: "cat-biryani-chicken", name: "Biryani (Chicken)", note: "Non-veg menu", position: 7 },
  { id: "cat-biryani-mutton", name: "Biryani (Mutton)", note: "Non-veg menu", position: 8 },
  { id: "cat-biryani-seafood", name: "Biryani (Seafood)", note: "Non-veg menu", position: 9 },
  { id: "cat-starters-chicken", name: "Starters (Chicken)", note: "Non-veg menu", position: 10 },
  { id: "cat-starters-prawns-fish", name: "Starters (Prawns & Fish)", note: "Non-veg menu", position: 11 },
  { id: "cat-starters-mutton", name: "Starters (Mutton)", note: "Non-veg menu", position: 12 },
  { id: "cat-tandoori-chicken", name: "Tandoori Chicken Kebab", note: "Half & full", position: 13 },
  { id: "cat-tandoori-chicken-other", name: "Tandoori Chicken — Other", note: "Non-veg menu", position: 14 },
  { id: "cat-curries-mutton", name: "Indian Curries (Mutton)", note: "Non-veg menu", position: 15 },
  { id: "cat-seafood-curries", name: "Seafood — Curries & Fry", note: "Non-veg menu", position: 16 },
  { id: "cat-noodles-chicken", name: "Chinese Noodles (Chicken)", note: "Non-veg menu", position: 17 },
  { id: "cat-rice-nonveg", name: "Chinese Rice (Chicken & Prawn)", note: "Non-veg menu", position: 18 },
  { id: "cat-egg-starters", name: "Egg Starters", note: "Egg menu", position: 19 },
  { id: "cat-egg-biryani", name: "Egg Biryani", note: "Egg menu", position: 20 },
  { id: "cat-egg-curries", name: "Egg Curries & Preparations", note: "Egg menu", position: 21 },
  { id: "cat-noodles-egg", name: "Chinese Noodles (Egg)", note: "Egg menu", position: 22 },
  { id: "cat-rice-egg", name: "Chinese Rice (Egg)", note: "Egg menu", position: 23 },
]

export function buildIsmailMenuDishes(): Dish[] {
  accentIdx = 0
  position = 0

  const veg = ["vegetarian"] as DietaryTag[]
  return [
    ...items("cat-veg-biryani", [
      ["Veg Biryani", 330],
      ["Paneer Biryani", 390],
      ["Kaju Biryani", 390],
      ["Mushroom Biryani", 390],
      ["Veg Biryani Family Pack", 660],
      ["Biryani Rice", 200],
    ], { dietary: veg, inShowcase: true }),

    ...items("cat-tandoori-veg", [
      ["Paneer Tikka", 425],
      ["Achari Paneer Tikka", 425],
      ["Paneer Malai Tikka", 425],
      ["Haryali Paneer Tikka", 425],
      ["Veg Hara Bhara Kebab", 425],
    ], { dietary: veg }),

    ...items("cat-curries-veg", [
      ["Mix Veg Curry", 300],
      ["Veg Chatpat", 300],
      ["Veg Kofta", 340],
      ["Veg Jaipuri", 300],
      ["Veg Kolapuri", 300],
      ["Palak Panner", 340],
      ["Plain Palak", 275],
      ["Paneer Butter Masala", 350],
      ["Mushroom Masala", 350],
      ["Mushroom Curry", 350],
      ["Methi Chaman", 350],
      ["Shahi Paneer", 350],
      ["Kadai Paneer", 350],
      ["Kadai Veg", 350],
      ["Kaju Paneer", 350],
      ["Kaju Masala", 350],
      ["Aloo Gobi Masala", 300],
      ["Kaju Tomato Curry", 350],
      ["Cashwenut Curry", 350],
    ], { dietary: veg }),

    ...items("cat-indian-bread", [
      ["Butter Naan", 60],
      ["Plain Naan", 50],
      ["Garlic Naan", 80],
      ["Kashmiri Naan", 100],
      ["Plain Roti", 45],
      ["Butter Roti", 55],
      ["Rumali Roti", 40],
      ["Masala Kulcha", 80],
      ["Aloo Paratha", 80],
      ["Paneer Paratha", 80],
    ], { dietary: veg }),

    ...items("cat-noodles-veg", [
      ["Soft Noodles (Veg)", 240],
      ["Schezwan Noodles (Veg)", 240],
    ], { dietary: veg }),

    ...items("cat-rice-veg", [
      ["Fried Rice (Veg)", 300],
      ["Schezwan Fried Rice (Veg)", 330],
      ["Mushroom Fried Rice", 300],
      ["Jeera Rice", 300],
      ["Veg Pulav", 300],
    ], { dietary: veg }),

    ...items("cat-rice-accompaniments", [
      ["Ragi Mudha", 165],
      ["Special Curd Rice", 150],
    ], { dietary: veg }),

    ...items("cat-biryani-chicken", [
      ["Mini Chicken Dum Biryani", 300],
      ["Full Chicken Dum Biryani", 440],
      ["Chicken Fry Piece Biryani", 440],
      ["Spl. Chicken Biryani", 440],
      ["Chicken 65 Biryani", 440],
      ["Chicken Lollipop Biryani", 440],
      ["Chicken Dum Family Pack", 880],
      ["Chicken Dum Jumbo Pack", 1300],
    ], {
      inShowcase: true,
      featured: false,
    }).map((d) =>
      d.name === "Full Chicken Dum Biryani"
        ? {
            ...d,
            featured: true,
            inShowcase: true,
            imageUrl: HERO_BIRYANI_IMAGE,
            imageAlt: HERO_BIRYANI_ALT,
          }
        : d,
    ),

    ...items("cat-biryani-mutton", [
      ["Mini Mutton Dum Biryani", 400],
      ["Full Mutton Biryani", 620],
      ["Nalligosh Biryani", 710],
      ["Shahigosh Biryani", 750],
      ["Kheema Biryani", 710],
      ["Mutton Family Pack", 1200],
      ["Mutton Jumbo Pack", 1800],
    ], { inShowcase: true }),

    dish("cat-biryani-seafood", "Fish Biryani", 520, { allergens: ["fish"], inShowcase: true }),
    dish("cat-biryani-seafood", "Prawn Biryani", 520, { allergens: ["crustaceans"], inShowcase: true }),

    ...items("cat-starters-chicken", [
      ["Chicken Manchurian", 440],
      ["Chicken Fry", 370],
      ["Chilli Chicken", 450],
      ["Chicken 65", 450],
      ["Chicken Majestic", 450],
      ["Lemon Chicken", 450],
      ["Pepper Chicken", 450],
      ["Chicken Drumstick", 450],
      ["Chicken Lollipop", 480],
      ["Ginger Chicken", 480],
      ["Garlic Chicken", 450],
      ["Schezwan Chicken", 450],
      ["Dragon Chicken", 450],
      ["Malai Murgh Chicken", 480],
      ["Hunan Chicken", 450],
      ["Basket Chicken", 450],
      ["Cashew Chicken", 480],
    ]),

    ...items("cat-starters-prawns-fish", [
      ["Loose Prawn", 480],
      ["Golden Fried Prawn", 480],
      ["Butter Garlic Prawn", 490],
      ["Prawn 65", 480],
      ["Chilly Prawn", 480],
      ["Prawn Manchurian", 480],
      ["Chilli Fish", 480],
      ["Apollo Fish", 480],
      ["Schezwan Fish", 520],
      ["Finger Fish", 520],
      ["Dragon Fish", 520],
      ["Lemon Fish", 520],
    ], { allergens: ["fish", "crustaceans"] }),

    ...items("cat-starters-mutton", [["Chilly Mutton", 600]]),

    dish("cat-tandoori-chicken", "Tangdi Kebab (Half)", 250),
    dish("cat-tandoori-chicken", "Tangdi Kebab (Full)", 460),
    dish("cat-tandoori-chicken", "Chicken Tandoori (Half)", 350),
    dish("cat-tandoori-chicken", "Chicken Tandoori (Full)", 630),
    dish("cat-tandoori-chicken", "Nawabi Tandoori (Half)", 350),
    dish("cat-tandoori-chicken", "Nawabi Tandoori (Full)", 630),
    dish("cat-tandoori-chicken", "Grill Chicken (Half)", 350),
    dish("cat-tandoori-chicken", "Grill Chicken (Full)", 630),

    ...items("cat-tandoori-chicken-other", [
      ["Chicken Tikka", 400],
      ["Murgh Malai Kebab", 450],
      ["Murgh Zafrani Tikka", 450],
      ["Chicken Bombay Mirchi Kebab", 450],
      ["Chicken Kalmi Kebab (4 pcs)", 460],
      ["Chicken Reshmi Kebab", 460],
      ["Chicken Dilkush Kebab", 570],
      ["Chicken Chilli Milli Kebab", 460],
      ["Chicken Peshwari Kebab", 460],
      ["Chicken Seekh Kebab", 460],
    ]),

    ...items("cat-curries-mutton", [
      ["Achari Mutton Curry", 600],
      ["Mutton Curry", 600],
      ["Mutton Masala", 600],
      ["Mutton Fry", 600],
      ["Kadai Mutton", 600],
      ["Mutton Kalimirchi", 600],
      ["Andhra Mutton Curry", 600],
    ]),

    ...items("cat-seafood-curries", [
      ["Prawns Curry", 450],
      ["Prawns Masala", 450],
      ["Kadai Prawns", 450],
      ["Prawns Fry", 450],
      ["Fish Fry (B/L)", 500],
      ["Fish Curry (B/L)", 450],
    ], { allergens: ["fish", "crustaceans"] }),

    ...items("cat-noodles-chicken", [
      ["Soft Noodles (Chicken)", 300],
      ["Schezwan Noodles (Chicken)", 310],
      ["Mix Non-Veg Noodles", 370],
    ]),

    ...items("cat-rice-nonveg", [
      ["Fried Rice (Chicken)", 360],
      ["Schezwan Fried Rice (Chicken)", 400],
      ["Special Chicken Fried Rice", 410],
      ["Prawn Fried Rice", 400],
      ["Mix Non-Veg Fried Rice", 390],
    ], { allergens: ["crustaceans"] }),

    ...items("cat-egg-starters", [
      ["Egg Chilly", 240],
      ["Egg Manchurian", 240],
      ["Egg 65", 240],
      ["Schezwan Egg", 240],
      ["Egg Roast", 240],
    ]),

    dish("cat-egg-biryani", "Egg Biryani", 360, { inShowcase: true }),

    ...items("cat-egg-curries", [
      ["Egg Curry", 240],
      ["Egg Burji", 240],
      ["Egg Masala", 240],
      ["Omlet", 150],
      ["Boiled Egg", 40],
    ]),

    ...items("cat-noodles-egg", [
      ["Soft Noodles (Egg)", 240],
      ["Schezwan Noodles (Egg)", 250],
    ]),

    ...items("cat-rice-egg", [
      ["Fried Rice (Egg)", 330],
      ["Schezwan Fried Rice (Egg)", 350],
    ]),
  ]
}

export const ismailDishes = buildIsmailMenuDishes()