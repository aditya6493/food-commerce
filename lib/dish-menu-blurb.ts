import type { Dish } from "./types"

/** Short line under the dish name on the menu — uses tagline/description when set. */
export function dishMenuBlurb(dish: Pick<Dish, "name" | "tagline" | "description" | "categoryId">): string {
  const fromField = dish.tagline.trim() || dish.description.trim()
  if (fromField) return fromField
  return inferMenuBlurb(dish.name, dish.categoryId ?? "")
}

function inferMenuBlurb(name: string, categoryId: string): string {
  const n = name.toLowerCase()
  const cat = categoryId.toLowerCase()

  if (n.includes("jumbo pack")) return "Extra-large portion for parties and gatherings."
  if (n.includes("family pack")) return "Generous family-size pack — same recipe, made to share."

  if (n.includes("mini") && n.includes("biryani")) return "Smaller plate — same dum style, lighter serving."
  if (n.includes("full") && n.includes("biryani")) return "Full plate of slow-cooked dum biryani."
  if (n.includes("dum biryani") || (n.includes("biryani") && n.includes("dum")))
    return "Traditional dum-cooked biryani with fragrant basmati rice."
  if (n.includes("fry piece")) return "Crispy fried chicken layered with spiced rice."
  if (n.includes("lollipop") && n.includes("biryani")) return "Chicken lollipop pieces with aromatic biryani rice."
  if (n.includes("65") && n.includes("biryani")) return "Spicy fry-style chicken folded into biryani rice."
  if (n.includes("spl.") || n.includes("special")) return "House special recipe with extra masala and depth."
  if (n.includes("kheema")) return "Minced mutton slow-cooked with spiced rice."
  if (n.includes("nalligosh") || n.includes("shahigosh")) return "Premium mutton cut, finished in dum."
  if (n.includes("prawn") && n.includes("biryani")) return "Prawns and basmati finished in dum style."
  if (n.includes("fish") && n.includes("biryani")) return "Fish and spiced rice — coastal-style biryani."
  if (n.includes("egg") && n.includes("biryani")) return "Boiled eggs layered with fragrant basmati."
  if (n.includes("mutton") && n.includes("biryani")) return "Tender mutton dum biryani."
  if (n.includes("chicken") && n.includes("biryani")) return "Chicken dum biryani — slow-cooked and aromatic."
  if (n.includes("veg") && n.includes("biryani")) return "Vegetable dum biryani with seasonal produce."

  if (n.includes("manchurian")) return "Indo-Chinese starter in tangy, glossy sauce."
  if (n.includes("schezwan")) return "Bold Schezwan heat and wok flavour."
  if (n.includes("chilli") || n.includes("chilly")) return "Dry toss with chilli, onion, and capsicum."
  if (n.includes(" 65") || n.endsWith(" 65") || n.includes("egg 65")) return "Crispy spicy fry — Hyderabad-style."
  if (n.includes("fried rice")) return "Wok-tossed rice with aromatics and sauce."
  if (n.includes("noodles")) return "Indo-Chinese noodles, wok-tossed to order."
  if (n.includes("pulav") || n.includes("pulao")) return "Lightly spiced rice with vegetables."

  if (n.includes("tangdi") || n.includes("kebab")) return "Marinated and finished in the tandoor."
  if (n.includes("tandoori") || n.includes("tikka") || n.includes("grill chicken"))
    return "Charcoal tandoor cook — juicy inside, char outside."
  if (n.includes("malai") || n.includes("reshmi") || n.includes("zafrani")) return "Creamy marinade, mild spice, tandoor-roasted."

  if (n.includes("kadai")) return "Kadai masala with bell pepper and crushed spice."
  if (n.includes("masala") && (n.includes("mutton") || n.includes("prawn") || n.includes("egg")))
    return "Rich onion-tomato masala, slow-simmered."
  if (n.includes("curry")) return "Homestyle gravy — best with rice or bread."
  if (n.includes(" fry") || n.endsWith(" fry")) return "Pan-fried with house masala and curry leaves."

  if (n.includes("curd rice")) return "Cooling tempered curd rice — South Indian classic."
  if (n.includes("ragi")) return "Traditional ragi mudha — hearty Andhra staple."
  if (n.includes("boiled egg")) return "Simple boiled egg — add to your meal."
  if (n.includes("omlet") || n.includes("omelet")) return "Fresh omelette, made to order."

  if (cat.includes("bread")) return "Fresh Indian bread — pairs with curries."
  if (cat.includes("biryani")) return "Basmati rice, house masala, finished in dum."
  if (cat.includes("tandoori")) return "From the tandoor, served hot."
  if (cat.includes("curr")) return "Gravy plate — rice or bread on the side."
  if (cat.includes("noodle") || cat.includes("rice")) return "Indo-Chinese wok plate."
  if (cat.includes("starter")) return "Starter portion — ideal to share."

  return "Made fresh in our Vijayawada kitchens."
}