import { HERO_BIRYANI_ALT, HERO_BIRYANI_IMAGE } from "./dish-images"
import type { Category, Dish, Allergen, DietaryTag } from "./types"

/** Generated from POS CSV — run scripts/build-ismail-menu-from-csv.ts to refresh. */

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
  "#d99ba6"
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

const veg = ["vegetarian"] as DietaryTag[]

function dish(categoryId: string, name: string, priceInr: number, extra: DishOpts = {}): Dish {
  const accent = ACCENTS[accentIdx++ % ACCENTS.length]
  const pos = position++
  const imageUrl =
    extra.inShowcase && name.toLowerCase().includes("chicken") && name.toLowerCase().includes("biryani")
      ? HERO_BIRYANI_IMAGE
      : (extra.imageUrl ?? null)
  const imageAlt =
    extra.inShowcase && imageUrl === HERO_BIRYANI_IMAGE ? HERO_BIRYANI_ALT : name
  return {
    id: `dish-${slug(categoryId)}-${slug(name)}`,
    categoryId,
    name,
    tagline: extra.tagline ?? "",
    description: extra.description ?? "",
    priceCents: r(priceInr),
    imageUrl,
    imageAlt,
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
  {
    "id": "cat-biryanis-veg",
    "name": "Biryani (Veg)",
    "note": "Veg menu",
    "position": 0
  },
  {
    "id": "cat-biryanis-egg",
    "name": "Egg Biryani",
    "note": "Egg menu",
    "position": 1
  },
  {
    "id": "cat-biryanis-nonveg",
    "name": "Biryani (Non-Veg)",
    "note": "Non-veg menu",
    "position": 2
  },
  {
    "id": "cat-soups-veg",
    "name": "Soups (Veg)",
    "note": "Veg menu",
    "position": 3
  },
  {
    "id": "cat-soups-nonveg",
    "name": "Soups (Non-Veg)",
    "note": "Non-veg menu",
    "position": 4
  },
  {
    "id": "cat-veg-starters",
    "name": "Veg Starters",
    "note": "Veg menu",
    "position": 5
  },
  {
    "id": "cat-egg-starters",
    "name": "Egg Starters",
    "note": "Egg menu",
    "position": 6
  },
  {
    "id": "cat-non-veg-starters",
    "name": "Non-Veg Starters",
    "note": "Non-veg menu",
    "position": 7
  },
  {
    "id": "cat-veg-tandoor",
    "name": "Veg Tandoor",
    "note": "Veg menu",
    "position": 8
  },
  {
    "id": "cat-non-veg-tandoor",
    "name": "Non-Veg Tandoor",
    "note": "Non-veg menu",
    "position": 9
  },
  {
    "id": "cat-grill-chicken-veg",
    "name": "Grill Chicken (Veg)",
    "note": "Veg menu",
    "position": 10
  },
  {
    "id": "cat-grill-chicken-nonveg",
    "name": "Grill Chicken (Non-Veg)",
    "note": "Non-veg menu",
    "position": 11
  },
  {
    "id": "cat-shawarma-veg",
    "name": "Shawarma (Veg)",
    "note": "Veg menu",
    "position": 12
  },
  {
    "id": "cat-shawarma-nonveg",
    "name": "Shawarma (Non-Veg)",
    "note": "Non-veg menu",
    "position": 13
  },
  {
    "id": "cat-indian-veg-curries",
    "name": "Indian Veg Curries",
    "note": "Veg menu",
    "position": 14
  },
  {
    "id": "cat-egg-curries",
    "name": "Egg Curries",
    "note": "Egg menu",
    "position": 15
  },
  {
    "id": "cat-non-veg-curries",
    "name": "Non-Veg Curries",
    "note": "Non-veg menu",
    "position": 16
  },
  {
    "id": "cat-chinese-rice-and-noodles-veg",
    "name": "Chinese Rice & Noodles (Veg)",
    "note": "Veg menu",
    "position": 17
  },
  {
    "id": "cat-chinese-rice-and-noodles-egg",
    "name": "Chinese Rice & Noodles (Egg)",
    "note": "Egg menu",
    "position": 18
  },
  {
    "id": "cat-chinese-rice-and-noodles-nonveg",
    "name": "Chinese Rice & Noodles (Non-Veg)",
    "note": "Non-veg menu",
    "position": 19
  },
  {
    "id": "cat-roti-and-naans-veg",
    "name": "Roti & Naans (Veg)",
    "note": "Veg menu",
    "position": 20
  },
  {
    "id": "cat-roti-and-naans-nonveg",
    "name": "Roti & Naans (Non-Veg)",
    "note": "Non-veg menu",
    "position": 21
  },
  {
    "id": "cat-desserts",
    "name": "Desserts",
    "note": "Veg menu",
    "position": 22
  },
  {
    "id": "cat-lucknowi-special-kebabs",
    "name": "Lucknowi Special Kebabs",
    "note": "Non-veg menu",
    "position": 23
  }
]

export function buildIsmailMenuDishes(): Dish[] {
  accentIdx = 0
  position = 0
  return [
    dish("cat-biryanis-veg", "Biryani Rice", 220, { dietary: veg, description: "A serving of fragrant biryani rice cooked with traditional whole spices, offered as a rice accompaniment without a chicken or mutton piece." }),
    dish("cat-biryanis-veg", "Kaju Biryani", 430, { dietary: veg, description: "A fragrant vegetarian biryani featuring cashews layered with basmati rice and aromatic spices." }),
    dish("cat-biryanis-veg", "Mushroom Biryani", 430, { dietary: veg, description: "Aromatic basmati rice cooked with mushrooms and a savoury blend of biryani spices." }),
    dish("cat-biryanis-veg", "Paneer Biryani", 430, { dietary: veg, description: "Paneer pieces layered with fragrant basmati rice and aromatic biryani spices." }),
    dish("cat-biryanis-veg", "Veg Biryani", 365, { dietary: veg, inShowcase: true, description: "Fragrant basmati rice layered with vegetables and a balanced blend of traditional biryani spices." }),
    dish("cat-biryanis-veg", "Veg Biryani Family Pack", 725, { dietary: veg, description: "A generous sharing pack of vegetable biryani, layered with fragrant rice and traditional spices." }),

    dish("cat-biryanis-egg", "Egg Biryani", 395, { description: "Aromatic basmati rice cooked with egg and traditional biryani spices for a satisfying meal." }),

    dish("cat-biryanis-nonveg", "Chicken 65 Biryani", 485, { description: "Biryani rice served with spicy chicken 65 pieces for a bold, crisp and aromatic combination." }),
    dish("cat-biryanis-nonveg", "Chicken Dum Family Pack", 970, { description: "A generous sharing pack of chicken biryani, layered with fragrant rice and traditional spices. The chicken dum family pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Dum Jumbo", 1430, { description: "A generous sharing pack of chicken biryani, layered with fragrant rice and traditional spices. The chicken dum jumbo option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Dum Jumbo Pack", 1430, { description: "A generous sharing pack of chicken biryani, layered with fragrant rice and traditional spices. The chicken dum jumbo pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Dum Single Pc", 80, { description: "The chicken dum single pc option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Fry Family Pack", 970, { description: "A generous sharing pack of chicken biryani, layered with fragrant rice and traditional spices. The chicken fry family pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Fry Jumbo Pack", 1430, { description: "A generous sharing pack of chicken biryani, layered with fragrant rice and traditional spices. The chicken fry jumbo pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Chicken Lollipop Biryani", 485, { description: "Aromatic biryani rice paired with seasoned chicken lollipop pieces." }),
    dish("cat-biryanis-nonveg", "Full Chicken Biryani", 485, { inShowcase: true, description: "Chicken dum biryani layered with fragrant basmati rice and a traditional blend of aromatic spices. The full chicken biryani option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Full Chicken Fry", 485, { description: "Biryani rice served with fried chicken, combining a savoury fried coating with traditional rice spices." }),
    dish("cat-biryanis-nonveg", "Grill Chicken Biryani", 485, { description: "Fragrant biryani rice served with grilled chicken and a robust spice blend." }),
    dish("cat-biryanis-nonveg", "Joint Chicken Biryani", 485, { description: "A hearty chicken biryani served with a chicken joint and fragrant, spice-layered rice." }),
    dish("cat-biryanis-nonveg", "Mini Chicken Biryani", 330, { description: "Chicken dum biryani layered with fragrant basmati rice and a traditional blend of aromatic spices. The mini chicken biryani option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Mini Chicken Fry", 330, { description: "Biryani rice served with fried chicken, combining a savoury fried coating with traditional rice spices in a mini portion." }),
    dish("cat-biryanis-nonveg", "Single Pc Chicken Dum", 275, { description: "A single-portion dum biryani served with one piece of chicken and aromatic basmati rice. The single pc chicken dum option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Spl.Chicken Biryani", 485, { description: "A signature chicken biryani prepared with fragrant rice and Ismail-style dum spices." }),
    dish("cat-biryanis-nonveg", "Full Mutton Biryani", 680, { description: "A rich mutton biryani layered with fragrant basmati rice and traditional spices. The full mutton biryani option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Kheema Biryani", 780, { description: "A rich mutton biryani layered with fragrant basmati rice and traditional spices with minced meat." }),
    dish("cat-biryanis-nonveg", "Mini Mutton Biryani", 440, { description: "A rich mutton biryani layered with fragrant basmati rice and traditional spices. The mini mutton biryani option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Mutton Dum Single Pc", 100, { description: "The mutton dum single pc option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Mutton Family Pack", 1320, { description: "A generous sharing pack of mutton biryani, layered with fragrant rice and traditional spices. The mutton family pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Mutton Jumbo Pack", 1980, { description: "A generous sharing pack of mutton biryani, layered with fragrant rice and traditional spices. The mutton jumbo pack option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Nalligoash Single Pc", 240, { description: "A single-piece nalli gosht biryani portion, pairing aromatic mutton with fragrant basmati rice and traditional dum spices." }),
    dish("cat-biryanis-nonveg", "Nalligosh Biryani", 780, { description: "A rich mutton biryani layered with fragrant basmati rice and traditional spices with a hearty nalli-gosht preparation." }),
    dish("cat-biryanis-nonveg", "Shahi Goash Biryani", 825, { description: "A rich mutton biryani layered with fragrant basmati rice and traditional spices. The shahi goash biryani option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Single Pc Mutton Dum", 385, { description: "A single-portion dum biryani served with one piece of mutton and aromatic basmati rice. The single pc mutton dum option is listed separately for guests choosing this biryani style or portion." }),
    dish("cat-biryanis-nonveg", "Fish Biryani", 570, { description: "Fragrant biryani rice layered with fish and a balanced blend of traditional spices." }),
    dish("cat-biryanis-nonveg", "Prawn Biryani", 570, { description: "Fragrant basmati rice paired with prawns and savoury biryani spices." }),

    dish("cat-soups-veg", "Tomato Soup (Veg)", 160, { dietary: veg, description: "A smooth tomato-based soup with a mellow tang and comforting savoury finish." }),
    dish("cat-soups-veg", "Veg Clear Soup", 170, { dietary: veg, description: "A light vegetables broth served clear, allowing the natural savoury flavour to come through." }),
    dish("cat-soups-veg", "Veg Hot & Sour Soup", 170, { dietary: veg, description: "A warming vegetables soup with a lively balance of heat and tangy sourness." }),
    dish("cat-soups-veg", "Veg Lemon Coriander", 170, { dietary: veg, description: "A light vegetables soup lifted with fresh citrus notes and fragrant coriander." }),
    dish("cat-soups-veg", "Veg Manchow Soup", 170, { dietary: veg, description: "An Indo-Chinese vegetables soup with a robust, savoury Manchow-style flavour." }),
    dish("cat-soups-veg", "Veg Mint Pepper Soup", 170, { dietary: veg, description: "A warming vegetables soup with refreshing mint and a gentle peppery finish." }),
    dish("cat-soups-veg", "Veg Noodles Soup", 170, { dietary: veg, description: "A savoury noodle soup with vegetables served in a gently seasoned broth." }),
    dish("cat-soups-veg", "Veg Sweet Corn Soup", 170, { dietary: veg, description: "A comforting sweet corn soup with the mellow sweetness of corn." }),

    dish("cat-soups-nonveg", "Chicken Clear Soup", 220, { description: "A light chicken broth served clear, allowing the natural savoury flavour to come through." }),
    dish("cat-soups-nonveg", "Chicken Hot & Sour", 220, { description: "A warming chicken soup with a lively balance of heat and tangy sourness." }),
    dish("cat-soups-nonveg", "Chicken Lemon", 220, { description: "A light chicken soup lifted with fresh citrus notes and fragrant coriander." }),
    dish("cat-soups-nonveg", "Chicken Manchow", 220, { description: "An Indo-Chinese chicken soup with a robust, savoury Manchow-style flavour." }),
    dish("cat-soups-nonveg", "Chicken Mint Pepper", 220, { description: "A warming chicken soup with refreshing mint and a gentle peppery finish." }),
    dish("cat-soups-nonveg", "Chicken Sweet Corn", 220, { description: "A comforting chicken soup with the mellow sweetness of corn." }),
    dish("cat-soups-nonveg", "Mutton Bones Soup", 300, { description: "A mutton bones soup preparation made with carefully selected ingredients and seasoned for a balanced, savoury flavour." }),
    dish("cat-soups-nonveg", "Mutton Hot N Sour Soup", 300, { description: "A warming tender mutton soup with a lively balance of heat and tangy sourness." }),
    dish("cat-soups-nonveg", "Mutton Marag (Full)", 690, { description: "A traditional Hyderabadi mutton marag, slow-simmered into a rich, aromatic broth; served as a full portion." }),
    dish("cat-soups-nonveg", "Mutton Marag (Half)", 390, { description: "A traditional Hyderabadi mutton marag, slow-simmered into a rich, aromatic broth; served as a half portion." }),

    dish("cat-veg-starters", "Babycorn Majestic", 305, { dietary: veg, description: "Baby corn seasoned in the restaurant�s distinctive style, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Babycorn Manchurian", 305, { dietary: veg, description: "Baby corn tossed in a spicy Indo-Chinese sauce, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Chilli Babycorn", 305, { dietary: veg, description: "Baby corn seasoned with chilli for a punchy, savoury bite, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Chilli Mushroom", 305, { dietary: veg, description: "Mushrooms seasoned with chilli for a punchy, savoury bite, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Chilli Paneer", 365, { dietary: veg, description: "Paneer seasoned with chilli for a punchy, savoury bite, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Crispy Babycorn", 335, { dietary: veg, description: "Baby corn finished with a crisp, well-seasoned coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Crispy Corn", 305, { dietary: veg, description: "Sweet corn finished with a crisp, well-seasoned coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Crispy Veg", 305, { dietary: veg, description: "Vegetables finished with a crisp, well-seasoned coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Gobi 65", 305, { dietary: veg, description: "Cauliflower prepared in a bold South Indian-style spiced coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Gobi Manchurian", 305, { dietary: veg, description: "Cauliflower tossed in a spicy Indo-Chinese sauce, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Honey Chilli Potato", 365, { dietary: veg, description: "Potato seasoned with chilli for a punchy, savoury bite, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Mix Veg Chinese", 1330, { dietary: veg, description: "Vegetables seasoned in the restaurant�s distinctive style, offering a satisfying contrast of texture and bold flavour. The mix veg chinese style is the defining feature of this starter." }),
    dish("cat-veg-starters", "Mushroom 65", 305, { dietary: veg, description: "Mushrooms prepared in a bold South Indian-style spiced coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Mushroom Fry", 305, { dietary: veg, description: "Mushrooms finished with a crisp, well-seasoned coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Mushroom Pepper Salt", 305, { dietary: veg, description: "Mushrooms seasoned in the restaurant�s distinctive style, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Paneer 65", 365, { dietary: veg, description: "Paneer prepared in a bold South Indian-style spiced coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Paneer Fingers", 400, { dietary: veg, description: "Paneer finished with a crisp, well-seasoned coating, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Paneer Majestic", 365, { dietary: veg, description: "Paneer seasoned in the restaurant�s distinctive style, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Veg Burani", 365, { dietary: veg, description: "Vegetables seasoned in the restaurant�s distinctive style, offering a satisfying contrast of texture and bold flavour. The veg burani style is the defining feature of this starter." }),
    dish("cat-veg-starters", "Veg Manchurian", 365, { dietary: veg, description: "Vegetables tossed in a spicy Indo-Chinese sauce, offering a satisfying contrast of texture and bold flavour." }),
    dish("cat-veg-starters", "Veg Spring Roll", 335, { dietary: veg, description: "Crisp pastry rolls filled with a savoury vegetable mixture and served as a crunchy starter." }),

    dish("cat-egg-starters", "Boiled Egg", 50, { description: "A simply boiled egg, served as a light and protein-rich accompaniment." }),
    dish("cat-egg-starters", "Egg 65", 265, { description: "Egg pieces tossed in a bold South Indian-style 65 seasoning for a spicy finish." }),
    dish("cat-egg-starters", "Egg Chilli", 265, { description: "Egg pieces tossed with chilli and savoury seasoning for a lively, spicy starter." }),
    dish("cat-egg-starters", "Egg Manchurian", 265, { description: "Egg pieces coated and tossed in a savoury Indo-Chinese Manchurian-style sauce." }),
    dish("cat-egg-starters", "Egg Roast", 265, { description: "Egg roasted with a savoury spice coating for a rich, well-seasoned bite." }),
    dish("cat-egg-starters", "Mexicon Omlet", 180, { description: "An egg omelette cooked with savoury seasoning and Mexican-inspired flavours." }),
    dish("cat-egg-starters", "Omlet", 130, { description: "An egg omelette cooked with savoury seasoning for a simple, satisfying bite." }),
    dish("cat-egg-starters", "Schezwan Egg", 265, { description: "Egg prepared with a punchy Schezwan-style seasoning for a hot, savoury finish." }),

    dish("cat-non-veg-starters", "Appolo Chicken", 490, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The appolo chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Basket Chicken", 419, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The basket chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Cashew Chicken", 480, { description: "Chicken prepared with cashews and aromatic seasoning for a rich, nutty-flavoured starter." }),
    dish("cat-non-veg-starters", "Chicken 555", 419, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The chicken 555 style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Chicken 65", 399, { description: "Chicken pieces coated in a bold South Indian-style 65 seasoning and fried for a spicy, crisp bite." }),
    dish("cat-non-veg-starters", "Chicken Afgani Dry", 480, { description: "Chicken prepared in an Afghani-inspired style with a rich, gently spiced coating." }),
    dish("cat-non-veg-starters", "Chicken Cheese Balls", 490, { description: "Bite-sized chicken and cheese balls, coated and fried for a crisp outside and rich centre." }),
    dish("cat-non-veg-starters", "Chicken Drumstic", 450, { description: "Chicken drumsticks coated in aromatic spices and cooked until richly seasoned." }),
    dish("cat-non-veg-starters", "Chicken Fry", 370, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The chicken fry style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Chicken Lolipop", 450, { description: "Chicken lollipop pieces seasoned and fried to a crisp finish, ideal as a finger-food starter." }),
    dish("cat-non-veg-starters", "Chicken Majestic", 419, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The chicken majestic style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Chicken Manchurian", 399, { description: "Chicken tossed in a savoury Indo-Chinese Manchurian sauce with a balanced blend of spices." }),
    dish("cat-non-veg-starters", "Chicken Sangrilla", 490, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The chicken sangrilla style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Chicken Spring Rolls", 490, { description: "Crisp rolls filled with a savoury chicken mixture and fried until golden." }),
    dish("cat-non-veg-starters", "Chilli Chicken", 399, { description: "Chicken tossed with chilli-forward seasoning for a hot, savoury finish." }),
    dish("cat-non-veg-starters", "Crunchy Chicken", 490, { description: "Chicken coated for extra crunch and cooked until crisp outside and tender inside." }),
    dish("cat-non-veg-starters", "Devil Spicy Chicken", 490, { description: "Chicken coated in a fiery, chilli-rich seasoning inspired by bold Indo-Chinese flavours. The devil spicy chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Dragon Chicken", 419, { description: "Chicken tossed in a bold, spicy sauce with a lively Indo-Chinese-style finish." }),
    dish("cat-non-veg-starters", "Garlic Chicken", 419, { description: "Chicken prepared with fragrant garlic and savoury spices for a rich, aromatic bite." }),
    dish("cat-non-veg-starters", "Ginger Chicken", 419, { description: "Chicken tossed with warming ginger and spices for a lively, aromatic flavour." }),
    dish("cat-non-veg-starters", "Hunaan Chicken", 419, { description: "Chicken cooked with a distinctive blend of aromatic spices for a savoury starter. The hunaan chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Ismail Spl Chicken Dry", 490, { description: "A signature Ismail-style preparation of chicken, finished with the restaurant�s distinctive spice blend." }),
    dish("cat-non-veg-starters", "Lemon Chicken", 419, { description: "Chicken finished with bright citrus notes and fragrant coriander for a fresh, savoury taste. The lemon chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Lemon Corriander Chicken", 490, { description: "Chicken finished with bright citrus notes and fragrant coriander for a fresh, savoury taste. The lemon corriander chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Malai Murgh Chicken", 550, { description: "Chicken prepared in a creamy malai-style marinade and cooked for a tender, mellow finish." }),
    dish("cat-non-veg-starters", "Pepper Chicken", 419, { description: "Chicken seasoned with cracked pepper and spices for a bold, aromatic finish." }),
    dish("cat-non-veg-starters", "Salsa Chicken", 490, { description: "Chicken tossed in a tangy salsa-style preparation with a lively, savoury finish." }),
    dish("cat-non-veg-starters", "Schezwan Chicken", 419, { description: "Chicken coated in a fiery, chilli-rich seasoning inspired by bold Indo-Chinese flavours. The schezwan chicken style is the defining feature of this starter." }),
    dish("cat-non-veg-starters", "Sizzler Chicken", 490, { description: "Seasoned chicken served in a sizzling-style preparation with a bold, savoury finish." }),
    dish("cat-non-veg-starters", "Chilli Mutton", 490, { description: "Tender mutton tossed with chilli-forward seasoning for a hot, savoury finish." }),
    dish("cat-non-veg-starters", "Ismail Spl Mutton", 725, { description: "A signature Ismail-style preparation of tender mutton, finished with the restaurant�s distinctive spice blend." }),
    dish("cat-non-veg-starters", "Mutton 65", 690, { description: "Tender mutton pieces coated in a bold South Indian-style 65 seasoning and fried for a spicy, crisp bite." }),
    dish("cat-non-veg-starters", "Mutton Manchurian", 690, { description: "Tender mutton tossed in a savoury Indo-Chinese Manchurian sauce with a balanced blend of spices." }),
    dish("cat-non-veg-starters", "Pepper Mutton", 690, { description: "Tender mutton seasoned with cracked pepper and spices for a bold, aromatic finish." }),
    dish("cat-non-veg-starters", "Appolo Fish", 480, { description: "Fish pieces cooked with a distinctive blend of aromatic spices for a savoury starter." }),
    dish("cat-non-veg-starters", "Butter Garlic Fish", 490, { description: "Fish pieces prepared with fragrant garlic and savoury spices for a rich, aromatic bite." }),
    dish("cat-non-veg-starters", "Chilli Fish", 480, { description: "Fish pieces tossed with chilli-forward seasoning for a hot, savoury finish." }),
    dish("cat-non-veg-starters", "Dragon Fish", 490, { description: "Fish pieces tossed in a bold, spicy sauce with a lively Indo-Chinese-style finish." }),
    dish("cat-non-veg-starters", "Finger Fish", 490, { description: "Fish pieces coated and fried until golden, with a crisp exterior and tender centre." }),
    dish("cat-non-veg-starters", "Fish 65", 490, { description: "Fish pieces pieces coated in a bold South Indian-style 65 seasoning and fried for a spicy, crisp bite." }),
    dish("cat-non-veg-starters", "Fish Manchurian", 490, { description: "Fish pieces tossed in a savoury Indo-Chinese Manchurian sauce with a balanced blend of spices." }),
    dish("cat-non-veg-starters", "Ginger Fish", 490, { description: "Fish pieces tossed with warming ginger and spices for a lively, aromatic flavour." }),
    dish("cat-non-veg-starters", "Ismail Spl Fish", 490, { description: "A signature Ismail-style preparation of fish pieces, finished with the restaurant�s distinctive spice blend." }),
    dish("cat-non-veg-starters", "Lemon Fish", 490, { description: "Fish pieces finished with bright citrus notes and fragrant coriander for a fresh, savoury taste." }),
    dish("cat-non-veg-starters", "Schezwan Fish", 480, { description: "Fish pieces coated in a fiery, chilli-rich seasoning inspired by bold Indo-Chinese flavours." }),
    dish("cat-non-veg-starters", "Butter Garlic Prawn", 490, { description: "Juicy prawns prepared with fragrant garlic and savoury spices for a rich, aromatic bite." }),
    dish("cat-non-veg-starters", "Chilli Prawn", 480, { description: "Juicy prawns tossed with chilli-forward seasoning for a hot, savoury finish." }),
    dish("cat-non-veg-starters", "Golden Fried Prawn", 480, { description: "Juicy prawns coated and fried until golden, with a crisp exterior and tender centre." }),
    dish("cat-non-veg-starters", "Ismail Spl Prawns", 485, { description: "A signature Ismail-style preparation of juicy prawns, finished with the restaurant�s distinctive spice blend." }),
    dish("cat-non-veg-starters", "Loose Prawan", 480, { description: "Juicy prawns cooked with a distinctive blend of aromatic spices for a savoury starter." }),
    dish("cat-non-veg-starters", "Prawn 65", 480, { description: "Juicy prawns pieces coated in a bold South Indian-style 65 seasoning and fried for a spicy, crisp bite." }),
    dish("cat-non-veg-starters", "Prawn Manchurian", 480, { description: "Juicy prawns tossed in a savoury Indo-Chinese Manchurian sauce with a balanced blend of spices." }),
    dish("cat-non-veg-starters", "Lemon Corriander Prawn", 490, { description: "The main ingredients finished with bright citrus notes and fragrant coriander for a fresh, savoury taste." }),

    dish("cat-veg-tandoor", "Achari Paneer Tikka", 470, { dietary: veg, description: "Paneer cubes coated with tangy pickling spices, then grilled in the tandoor for a lightly charred, flavourful finish." }),
    dish("cat-veg-tandoor", "Afgani Paneer Tikka", 470, { dietary: veg, description: "Paneer cubes coated with a creamy, mild marinade, then grilled in the tandoor for a lightly charred, flavourful finish. The afgani paneer tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-veg-tandoor", "Amritsari Ajwani", 520, { dietary: veg, description: "Paneer cubes coated with aromatic tandoori spices, then grilled in the tandoor for a lightly charred, flavourful finish. The amritsari ajwani variation gives this grilled selection its own menu identity." }),
    dish("cat-veg-tandoor", "Banjara Paneer Tikka", 520, { dietary: veg, description: "Paneer cubes coated with aromatic tandoori spices, then grilled in the tandoor for a lightly charred, flavourful finish. The banjara paneer tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-veg-tandoor", "Hariyali Mushroom", 450, { dietary: veg, description: "Mushrooms marinated with herbs and green seasoning and cooked in the tandoor for a smoky finish." }),
    dish("cat-veg-tandoor", "Hariyali Paneer Tikka", 470, { dietary: veg, description: "Paneer cubes coated with herbs and green seasoning, then grilled in the tandoor for a lightly charred, flavourful finish." }),
    dish("cat-veg-tandoor", "Paneer Malai Tikka", 470, { dietary: veg, description: "Paneer cubes coated with a creamy, mild marinade, then grilled in the tandoor for a lightly charred, flavourful finish. The paneer malai tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-veg-tandoor", "Paneer Tikka", 470, { dietary: veg, description: "Paneer cubes coated with aromatic tandoori spices, then grilled in the tandoor for a lightly charred, flavourful finish. The paneer tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-veg-tandoor", "Tandoori Mushroom", 450, { dietary: veg, description: "Mushrooms marinated with aromatic tandoori spices and cooked in the tandoor for a smoky finish." }),
    dish("cat-veg-tandoor", "Veg Hara Bara Kebab", 470, { dietary: veg, description: "A green vegetable and herb kebab shaped and grilled in the tandoor for a smoky finish." }),
    dish("cat-veg-tandoor", "Veg Seekh Kebab", 485, { dietary: veg, description: "A seasoned vegetable mixture shaped on skewers and cooked in the tandoor until lightly charred." }),

    dish("cat-non-veg-tandoor", "Achari Chicken Tikka", 605, { description: "Chicken marinated with tangy achari spices and cooked in the tandoor for a tender centre and smoky, charred finish." }),
    dish("cat-non-veg-tandoor", "Badami Chicken Tikka", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The badami chicken tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Alishaan Kebab", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken alishaan kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Bombay Mirchi Kebab", 525, { description: "Chicken marinated with a bold chilli marinade and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken bombay mirchi kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Chilli Milli Kebab", 535, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken chilli milli kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Dilkush Kebab", 665, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken dilkush kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Kalmi Kebab (4 Pcs)", 535, { description: "Four chicken pieces marinated with aromatic spices and grilled until tender with a smoky tandoori finish." }),
    dish("cat-non-veg-tandoor", "Chicken Peshwari Kebab", 535, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken peshwari kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Reshmi Kebab", 535, { description: "Chicken marinated with a creamy, mild marinade and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken reshmi kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Seekh Kebab", 490, { description: "Chicken seasoned with traditional kebab spices, shaped or cut for grilling and cooked until aromatic and tender." }),
    dish("cat-non-veg-tandoor", "Chicken Tikka", 470, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Hariyali Chicken Tikka", 605, { description: "Chicken marinated with herbs and green seasoning and cooked in the tandoor for a tender centre and smoky, charred finish. The hariyali chicken tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Lassoni Chicken Tikka", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The lassoni chicken tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Murgh Angara", 545, { description: "Chicken marinated with a bold chilli marinade and cooked in the tandoor for a tender centre and smoky, charred finish. The murgh angara variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Murgh Banjara Tikka", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The murgh banjara tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Murgh Malai Kebab", 525, { description: "Chicken marinated with a creamy, mild marinade and cooked in the tandoor for a tender centre and smoky, charred finish. The murgh malai kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Murgh Pahadi Tikka", 605, { description: "Chicken marinated with herbs and green seasoning and cooked in the tandoor for a tender centre and smoky, charred finish. The murgh pahadi tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Murgh Zafrani Tikka", 525, { description: "Chicken marinated with saffron-inspired aromatic seasoning and cooked in the tandoor for a tender centre and smoky, charred finish." }),
    dish("cat-non-veg-tandoor", "Punjabi Tangdi Kebab", 485, { description: "Chicken drumsticks marinated with Punjabi-style spices and grilled until tender with a smoky, lightly charred finish. The punjabi tangdi kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Tandoori Chicken Full", 725, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The tandoori chicken full variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Tandoori Chicken Half", 400, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The tandoori chicken half variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Tangdi Kebab", 535, { description: "Chicken drumsticks marinated with Punjabi-style spices and grilled until tender with a smoky, lightly charred finish. The tangdi kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Tangdi Kebab Half", 290, { description: "Chicken drumsticks marinated with Punjabi-style spices and grilled until tender with a smoky, lightly charred finish; half portion." }),
    dish("cat-non-veg-tandoor", "Mutton Raan", 2500, { description: "A substantial cut of tender mutton marinated with aromatic spices and prepared for a rich, slow-cooked tandoori-style finish. The mutton raan variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Mutton Seekh Kebab", 725, { description: "Tender mutton seasoned with traditional kebab spices, shaped or cut for grilling and cooked until aromatic and tender. The mutton seekh kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Mutton Shoulder", 2500, { description: "A substantial cut of tender mutton marinated with aromatic spices and prepared for a rich, slow-cooked tandoori-style finish. The mutton shoulder variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Achari Fish Tikka", 585, { description: "Fish pieces marinated with tangy achari spices and grilled for a charred finish." }),
    dish("cat-non-veg-tandoor", "Amrithsari Fish Tikka", 585, { description: "Fish pieces marinated with traditional tandoori spices and grilled for a charred finish. The amrithsari fish tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Azwani Fish Tikka", 585, { description: "Fish pieces marinated with traditional tandoori spices and grilled for a charred finish. The azwani fish tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Fish Tandoori", 585, { description: "Fish pieces marinated with traditional tandoori spices and grilled for a charred finish. The fish tandoori variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Fish Tikka", 585, { description: "Fish pieces marinated with traditional tandoori spices and grilled for a charred finish. The fish tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Lassoni Fish Tikka", 725, { description: "Fish pieces marinated with garlic and aromatic seasoning and grilled for a charred finish." }),
    dish("cat-non-veg-tandoor", "Pomfret Fish", 605, { description: "Fish pieces marinated with traditional tandoori spices and grilled for a charred finish. The pomfret fish variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Peri Peri Prawns", 605, { description: "Juicy prawns seasoned with peri-peri spices and cooked over high heat for a smoky finish." }),
    dish("cat-non-veg-tandoor", "Prawn Tandoori", 495, { description: "Juicy prawns seasoned with tandoori masala and cooked over high heat for a smoky finish. The prawn tandoori variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Tandoori Prawns", 605, { description: "Juicy prawns seasoned with tandoori masala and cooked over high heat for a smoky finish. The tandoori prawns variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Chicken Jumbo Platter (5 Types Of Kebab)", 1815, { description: "A sharing selection of assorted kebabs, grilled with aromatic seasoning and served as a generous centrepiece. The chicken jumbo platter (5 types of kebab) variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Mix Tandoori Platter (Chicken, Lamb, Fish, Prawn)", 1815, { description: "A sharing selection of assorted kebabs, grilled with aromatic seasoning and served as a generous centrepiece. The mix tandoori platter (chicken, lamb, fish, prawn) variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Ismail Spl Kebab", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The ismail Spl kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Ismail Spl Tikka", 605, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The ismail Spl tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Nawabi Tandoori Full", 725, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The nawabi tandoori full variation gives this grilled selection its own menu identity." }),
    dish("cat-non-veg-tandoor", "Nawabi Tandoori Half", 425, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The nawabi tandoori half variation gives this grilled selection its own menu identity." }),

    dish("cat-grill-chicken-veg", "Rumali Roti", 50, { dietary: veg, description: "A thin, soft handkerchief-style flatbread, ideal for wrapping grilled chicken or pairing with gravies." }),

    dish("cat-grill-chicken-nonveg", "Grill Chicken Full", 665, { description: "A full chicken portion marinated with Ismail-style spices and grilled until smoky outside and juicy inside." }),
    dish("cat-grill-chicken-nonveg", "Grill Chicken Half", 365, { description: "A half chicken portion marinated with Ismail-style spices and grilled until smoky outside and juicy inside." }),

    dish("cat-shawarma-veg", "Paneer Shawarma", 200, { dietary: veg, description: "A soft shawarma wrap filled with paneer and complementary savoury accompaniments." }),
    dish("cat-shawarma-veg", "Veg Shawarma", 130, { dietary: veg, description: "A soft shawarma wrap filled with savoury vegetables and complementary savoury accompaniments." }),
    dish("cat-shawarma-veg", "Extra Mayonaise", 50, { dietary: veg, description: "A creamy mayonnaise add-on to enrich your shawarma wrap." }),

    dish("cat-shawarma-nonveg", "Chicken Shawarma", 170, { description: "A soft shawarma wrap filled with seasoned chicken and complementary savoury accompaniments." }),
    dish("cat-shawarma-nonveg", "Spl Chicken Shawarma", 195, { description: "A signature Ismail-style shawarma wrap filled with seasoned chicken and layered with bold, savoury seasoning." }),
    dish("cat-shawarma-nonveg", "Spl Chi Cheese Shawarma", 200, { description: "A signature chicken shawarma wrap with a creamy cheese addition and a generously seasoned filling." }),

    dish("cat-indian-veg-curries", "Aloo Gobi Masala", 340, { dietary: veg, description: "Potato and cauliflower cooked together in a spiced masala gravy until tender and flavourful." }),
    dish("cat-indian-veg-curries", "Aloo Tomato Curry", 365, { dietary: veg, description: "Potatoes simmered with tomato in a tangy, savoury Indian curry gravy." }),
    dish("cat-indian-veg-curries", "Hyderabadi Veg", 425, { dietary: veg, description: "A rich, Hyderabadi-inspired mixed vegetable curry with layered spices and a hearty gravy. The hyderabadi veg preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Kadai Paneer", 385, { dietary: veg, description: "Paneer cooked in a spiced kadai gravy with aromatic Indian spices." }),
    dish("cat-indian-veg-curries", "Kadai Veg", 385, { dietary: veg, description: "Vegetables cooked in an aromatic Indian-style gravy with a balanced blend of spices. The kadai veg preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Kaju Masala", 385, { dietary: veg, description: "Cashews simmered in a rich, aromatic Indian gravy for a mildly sweet and savoury curry. The kaju masala preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Kaju Paneer", 385, { dietary: veg, description: "Paneer cooked in a cashew-enriched gravy with aromatic Indian spices." }),
    dish("cat-indian-veg-curries", "Kaju Tomato Curry", 385, { dietary: veg, description: "Cashews simmered in a rich, aromatic Indian gravy for a mildly sweet and savoury curry. The kaju tomato curry preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Malai Kofta", 425, { dietary: veg, description: "Soft cream-rich dumplings simmered in a gently spiced Indian gravy." }),
    dish("cat-indian-veg-curries", "Mix Veg Curry", 340, { dietary: veg, description: "Vegetables cooked in an aromatic Indian-style gravy with a balanced blend of spices. The mix veg curry preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Mushroom Curry", 385, { dietary: veg, description: "Mushrooms simmered in a spiced gravy with aromatic seasoning." }),
    dish("cat-indian-veg-curries", "Mushroom Masala", 385, { dietary: veg, description: "Mushrooms simmered in a rich masala gravy with aromatic seasoning." }),
    dish("cat-indian-veg-curries", "Palak Paneer", 375, { dietary: veg, description: "Paneer cubes simmered in a smooth spinach gravy with a mellow, savoury spice profile." }),
    dish("cat-indian-veg-curries", "Paneer Butter Masala", 385, { dietary: veg, description: "Paneer cooked in a buttery tomato gravy with aromatic Indian spices." }),
    dish("cat-indian-veg-curries", "Paneer Lababdar", 425, { dietary: veg, description: "Paneer cooked in a rich, creamy gravy with aromatic Indian spices. The paneer lababdar preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Paneer Pasanda", 425, { dietary: veg, description: "Paneer cooked in a rich, creamy gravy with aromatic Indian spices. The paneer pasanda preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Plain Palak", 305, { dietary: veg, description: "A smooth spinach-based curry seasoned with Indian spices, served without paneer." }),
    dish("cat-indian-veg-curries", "Shahi Paneer", 385, { dietary: veg, description: "Paneer cooked in a rich, creamy gravy with aromatic Indian spices. The shahi paneer preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Veg Chatpat", 340, { dietary: veg, description: "Vegetables cooked in an aromatic Indian-style gravy with a balanced blend of spices. The veg chatpat preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Veg Jaipuri", 340, { dietary: veg, description: "Vegetables cooked in an aromatic Indian-style gravy with a balanced blend of spices. The veg jaipuri preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Veg Kofta", 375, { dietary: veg, description: "Soft vegetable dumplings simmered in a gently spiced Indian gravy." }),
    dish("cat-indian-veg-curries", "Veg Kolapuri", 340, { dietary: veg, description: "Vegetables cooked in an aromatic Indian-style gravy with a balanced blend of spices. The veg kolapuri preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Cashewnut Curry", 385, { dietary: veg, description: "Cashews simmered in a rich, aromatic Indian gravy for a mildly sweet and savoury curry. The cashewnut curry preparation gives this menu item its distinct character." }),
    dish("cat-indian-veg-curries", "Methi Chaman", 385, { dietary: veg, description: "A North Indian-style curry combining fenugreek leaves with a rich, savoury gravy." }),
    dish("cat-indian-veg-curries", "Nizami Handi", 425, { dietary: veg, description: "A rich, Hyderabadi-inspired mixed vegetable curry with layered spices and a hearty gravy. The nizami handi preparation gives this menu item its distinct character." }),

    dish("cat-egg-curries", "Egg Bhurji", 265, { description: "Eggs scrambled with onion-style masala seasoning and spices for a soft, savoury preparation." }),
    dish("cat-egg-curries", "Egg Curry", 265, { description: "Boiled eggs served in a traditional Indian curry gravy seasoned with aromatic spices." }),
    dish("cat-egg-curries", "Egg Masala", 265, { description: "Eggs simmered in a thick, spiced masala gravy with a rich and savoury finish." }),

    dish("cat-non-veg-curries", "Achari Chicken Curry", 495, { description: "Chicken simmered in a tangy pickle-spice gravy with a bold, aromatic finish." }),
    dish("cat-non-veg-curries", "Andhra Chicken", 495, { description: "Chicken prepared in an Andhra-style curry with a bold, chilli-forward spice profile." }),
    dish("cat-non-veg-curries", "Butter Chicken", 495, { description: "Chicken simmered in a smooth, buttery tomato gravy with a gently spiced, creamy finish." }),
    dish("cat-non-veg-curries", "Chicken Afgani", 495, { description: "Chicken cooked in a creamy Afghani-inspired gravy with a mild, aromatic spice profile." }),
    dish("cat-non-veg-curries", "Chicken Chatpat", 495, { description: "Chicken cooked in a lively, tangy masala gravy with a punchy spice finish." }),
    dish("cat-non-veg-curries", "Chicken Curry", 495, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The chicken curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Curry Bone", 495, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The chicken curry bone preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Dopiyaja", 495, { description: "Chicken cooked in a dopiaza-style gravy with a pronounced onion flavour and warming spices." }),
    dish("cat-non-veg-curries", "Chicken Kolapuri", 495, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The chicken kolapuri preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Masala", 460, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The chicken masala preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Moglai", 495, { description: "Chicken prepared in a rich North Indian-style gravy with aromatic spices. The chicken moglai preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Patiyala", 495, { description: "Chicken prepared in a rich North Indian-style gravy with aromatic spices. The chicken patiyala preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Chicken Tikka Masala", 535, { description: "Tandoor-style chicken tikka pieces simmered in a rich, spiced masala gravy." }),
    dish("cat-non-veg-curries", "Chicken Zafrani Murgh", 495, { description: "Chicken simmered in a fragrant, saffron-inspired gravy with a rich Mughlai-style character." }),
    dish("cat-non-veg-curries", "Damka Chicken", 495, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The damka chicken preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Ismail Spl Chicken Curry", 490, { description: "A signature Ismail chicken curry prepared in a distinctive, aromatic house spice blend." }),
    dish("cat-non-veg-curries", "Kadai Chicken", 495, { description: "Chicken cooked with kadai-style spices in a thick, aromatic gravy." }),
    dish("cat-non-veg-curries", "Murgh Musallam", 495, { description: "A rich Mughlai-style whole-chicken preparation cooked in an aromatic, deeply seasoned gravy." }),
    dish("cat-non-veg-curries", "Punjabi Chicken", 535, { description: "Chicken simmered in a traditional Indian curry gravy with a balanced blend of aromatic spices. The punjabi chicken preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Shahi Chicken", 490, { description: "Chicken prepared in a rich North Indian-style gravy with aromatic spices. The shahi chicken preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Achari Mutton Curry", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The achari mutton curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Andhra Mutton Curry", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The andhra mutton curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Damka Mutton Curry", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The damka mutton curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Kadai Mutton", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The kadai mutton preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Mutton Badami Goash", 690, { description: "Tender mutton slow-cooked in a cashew-enriched Indian gravy until richly flavoured." }),
    dish("cat-non-veg-curries", "Mutton Curry", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The mutton curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Mutton Fry", 690, { description: "Tender mutton coated with spices and fried for a savoury, well-seasoned finish." }),
    dish("cat-non-veg-curries", "Mutton Kalimirchi", 690, { description: "Tender mutton slow-cooked in a pepper-forward Indian gravy until richly flavoured." }),
    dish("cat-non-veg-curries", "Mutton Kheema", 690, { description: "Minced mutton cooked with aromatic spices in a thick, robust masala preparation. The mutton kheema preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Mutton Kheema Masala", 690, { description: "Minced mutton cooked with aromatic spices in a thick, robust masala preparation. The mutton kheema masala preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Mutton Lahori", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The mutton lahori preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Mutton Masala", 690, { description: "Tender mutton slow-cooked in a robust, aromatic Indian gravy until richly flavoured. The mutton masala preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Fish Curry [B/L]", 495, { description: "Fish pieces cooked in a traditional, spice-rich curry gravy." }),
    dish("cat-non-veg-curries", "Fish Fry [B/L]", 555, { description: "Fish pieces coated with spices and fried for a savoury, well-seasoned finish." }),
    dish("cat-non-veg-curries", "Kadai Prawns", 495, { description: "Juicy prawns simmered in a kadai-style gravy with aromatic Indian seasoning." }),
    dish("cat-non-veg-curries", "Prawns Curry", 495, { description: "Juicy prawns simmered in a spice-rich gravy with aromatic Indian seasoning. The prawns curry preparation gives this menu item its distinct character." }),
    dish("cat-non-veg-curries", "Prawns Fry", 495, { description: "Juicy prawns coated with spices and fried for a savoury, well-seasoned finish." }),
    dish("cat-non-veg-curries", "Prawns Masala", 495, { description: "Juicy prawns simmered in a spice-rich gravy with aromatic Indian seasoning. The prawns masala preparation gives this menu item its distinct character." }),

    dish("cat-chinese-rice-and-noodles-veg", "Jeera Rice", 340, { dietary: veg, description: "Steamed rice tossed with cumin seeds for a simple, aromatic jeera flavour." }),
    dish("cat-chinese-rice-and-noodles-veg", "Mushroom Fried Rice", 340, { dietary: veg, description: "Wok-tossed fried rice with mushrooms, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-veg", "Schezwan Veg", 255, { dietary: veg, description: "Fried rice prepared with vegetables and a bold, spicy Schezwan seasoning. The schezwan veg version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-veg", "Schezwan Veg Fried", 365, { dietary: veg, description: "Fried rice prepared with vegetables and a bold, spicy Schezwan seasoning. The schezwan veg fried version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-veg", "Veg Fried Rice", 340, { dietary: veg, description: "Wok-tossed fried rice with vegetables, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-veg", "Veg Paluv", 340, { dietary: veg, description: "Vegetable pulao made with fragrant rice and a mild blend of whole spices." }),
    dish("cat-chinese-rice-and-noodles-veg", "Veg Soft Noodles", 240, { dietary: veg, description: "Wok-tossed noodles with vegetables, finished with savoury Indo-Chinese seasoning." }),

    dish("cat-chinese-rice-and-noodles-egg", "Egg Fried Rice", 365, { description: "Wok-tossed fried rice with egg, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-egg", "Schezwan Egg", 280, { description: "Fried rice prepared with egg and a bold, spicy Schezwan seasoning. The schezwan egg version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-egg", "Schezwan Egg Fried", 385, { description: "Fried rice prepared with egg and a bold, spicy Schezwan seasoning. The schezwan egg fried version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-egg", "Schezwan Egg Noodles", 280, { description: "Noodles prepared with egg and a bold, spicy Schezwan seasoning." }),

    dish("cat-chinese-rice-and-noodles-nonveg", "Chicken Fried Rice", 425, { description: "Wok-tossed fried rice with chicken, finished with savoury Indo-Chinese seasoning. The chicken fried rice version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Chicken Soft Noodles", 335, { description: "Wok-tossed noodles with chicken, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Schezwan Chicken", 435, { description: "Fried rice prepared with chicken and a bold, spicy Schezwan seasoning." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Schezwan Chicken Noodles", 345, { description: "Noodles prepared with chicken and a bold, spicy Schezwan seasoning." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Spl Chicken Fried Rice", 455, { description: "Wok-tossed fried rice with chicken, finished with savoury Indo-Chinese seasoning. The spl chicken fried rice version offers a separate choice within the wok-favourites selection." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Prawn Fried Rice", 485, { description: "Wok-tossed fried rice with prawns, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Mix Fried Rice", 435, { description: "Wok-tossed fried rice with chicken, egg and prawns, finished with savoury Indo-Chinese seasoning." }),
    dish("cat-chinese-rice-and-noodles-nonveg", "Mix Noodles", 415, { description: "Wok-tossed noodles with chicken, egg and prawns, finished with savoury Indo-Chinese seasoning." }),

    dish("cat-roti-and-naans-veg", "Aaloo Paratha", 100, { dietary: veg, description: "A soft paratha filled with seasoned potato and griddled until golden." }),
    dish("cat-roti-and-naans-veg", "Butter Naan", 70, { dietary: veg, description: "A freshly prepared naan finished with a layer of butter." }),
    dish("cat-roti-and-naans-veg", "Butter Roti", 65, { dietary: veg, description: "A freshly prepared roti finished with a layer of butter." }),
    dish("cat-roti-and-naans-veg", "Folding Naan", 80, { dietary: veg, description: "A soft, folded naan baked fresh to pair with curries and kebabs." }),
    dish("cat-roti-and-naans-veg", "Garlic Naan", 100, { dietary: veg, description: "A freshly baked naan topped with fragrant garlic for a savoury finish." }),
    dish("cat-roti-and-naans-veg", "Kashmiri Naan", 120, { dietary: veg, description: "A speciality naan with a mildly sweet, rich Kashmiri-style flavour." }),
    dish("cat-roti-and-naans-veg", "Lachha Paratha", 100, { dietary: veg, description: "A flaky, multi-layered paratha cooked on the griddle until golden." }),
    dish("cat-roti-and-naans-veg", "Masala Kulcha", 100, { dietary: veg, description: "A soft, oven-baked kulcha seasoned with masala spices with a lightly crisp exterior." }),
    dish("cat-roti-and-naans-veg", "Paneer Paratha", 100, { dietary: veg, description: "A freshly prepared paratha stuffed with mildly spiced paneer." }),
    dish("cat-roti-and-naans-veg", "Plain Kulcha", 80, { dietary: veg, description: "A soft, oven-baked kulcha served plain with a lightly crisp exterior." }),
    dish("cat-roti-and-naans-veg", "Plain Naan", 60, { dietary: veg, description: "A freshly prepared, soft naan suited to pairing with curries and gravies." }),
    dish("cat-roti-and-naans-veg", "Plain Roti", 55, { dietary: veg, description: "A freshly prepared, soft roti suited to pairing with curries and gravies." }),

    dish("cat-roti-and-naans-nonveg", "Kheema Paratha", 180, { description: "A golden paratha stuffed with savoury minced meat and cooked until crisp on the outside." }),

    dish("cat-desserts", "Apricot Delight", 195, { dietary: veg, description: "A Hyderabadi-style fruit dessert featuring tender apricots and a rich, sweet finish." }),
    dish("cat-desserts", "Cheese Kunafa", 330, { dietary: veg, description: "A crisp, golden kunafa dessert filled with cheese for a sweet-and-savoury centre." }),
    dish("cat-desserts", "Cream Kunafa", 330, { dietary: veg, description: "A crisp, golden kunafa dessert filled with smooth cream." }),
    dish("cat-desserts", "Double Ka Meetha", 195, { dietary: veg, description: "A classic Hyderabadi dessert of golden-fried bread simmered in sweetened milk and finished with nuts." }),
    dish("cat-desserts", "Kheer", 150, { dietary: veg, description: "A traditional rice pudding simmered in milk and delicately flavoured with cardamom and nuts." }),
    dish("cat-desserts", "Mango Delight", 180, { dietary: veg, description: "A smooth, chilled-style dessert highlighting the mellow sweetness and tropical flavour of ripe mango." }),
    dish("cat-desserts", "Nutalla Kunafa", 385, { dietary: veg, description: "A crisp, golden kunafa dessert layered with a chocolate-hazelnut spread." }),
    dish("cat-desserts", "Passion Delight", 180, { dietary: veg, description: "A fruit-forward dessert with bright passion-fruit tang balanced by sweetness." }),

    dish("cat-lucknowi-special-kebabs", "Chicken Gulnar Tikka", 590, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken gulnar tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Gulati Kebab", 690, { description: "The main ingredients seasoned with traditional kebab spices, shaped or cut for grilling and cooked until aromatic and tender." }),
    dish("cat-lucknowi-special-kebabs", "Laham Charsi Single Pc", 375, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The laham charsi single pc variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Mutton Boti Kebab", 690, { description: "Tender mutton seasoned with traditional kebab spices, shaped or cut for grilling and cooked until aromatic and tender. The mutton boti kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Mutton Kakori Kebab", 690, { description: "Tender mutton seasoned with traditional kebab spices, shaped or cut for grilling and cooked until aromatic and tender. The mutton kakori kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Pathar Ka Gosht", 690, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The pathar ka gosht variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Chicken Akbari Kebab", 550, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken akbari kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Chicken Chatkara Kebab", 550, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken chatkara kebab variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Chicken Lazzat Tikka", 550, { description: "Chicken marinated with a fragrant tandoori spice blend and cooked in the tandoor for a tender centre and smoky, charred finish. The chicken lazzat tikka variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Lucknowi Chicken Spl Kebab Platter", 2500, { description: "A sharing selection of assorted kebabs, grilled with aromatic seasoning and served as a generous centrepiece. The lucknowi chicken spl kebab platter variation gives this grilled selection its own menu identity." }),
    dish("cat-lucknowi-special-kebabs", "Lucknowi Mutton Spl Kebab Platter", 3000, { description: "A sharing selection of assorted kebabs, grilled with aromatic seasoning and served as a generous centrepiece. The lucknowi mutton spl kebab platter variation gives this grilled selection its own menu identity." }),
  ]
}

export const ismailDishes = buildIsmailMenuDishes()
