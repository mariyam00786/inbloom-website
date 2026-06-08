export const PRODUCTS = [
  {
    _id: "1", slug: "ranunculus-bouquet",
    name: "Ranunculus Bouquet", subtitle: "Soft white zephyr",
    price: 1750, priceFrom: true, category: "bouquets",
    isFeatured: true, inStock: true,
    colors: ["#f5c0b0","#fce8d0","#d0c0e8"],
    description: "Delicate handcrafted ranunculus in soft pastel shades.",
    composition: "15–17 ranunculus stems, eucalyptus, seasonal greenery",
    images: [
      "https://images.unsplash.com/photo-1490750967868-88df5691cc4a?w=800&q=80",
      "https://images.unsplash.com/photo-1487530811015-780b7b14ab3b?w=800&q=80",
      "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=800&q=80"
    ],
  },
  {
    _id: "2", slug: "nezhnist-bouquet",
    name: "Нежность", subtitle: "Author's spring bouquet",
    price: 6000, priceFrom: false, category: "compositions",
    isFeatured: true, inStock: true,
    colors: ["#e8b0c0","#f5c0b0","#d4a0a8"],
    description: "Signature author's composition of peonies and garden roses.",
    composition: "Peonies, garden roses, lisianthus, eucalyptus",
    images: [
      "https://images.unsplash.com/photo-1561328399-f94d2ce78679?w=800&q=80",
      "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&q=80"
    ],
  },
  {
    _id: "3", slug: "peony-bouquet",
    name: "Peony Bouquet", subtitle: "Pink peony cloud",
    price: 1500, priceFrom: true, category: "bouquets",
    isFeatured: true, inStock: true,
    colors: ["#f5c0c8","#fce8e0","#e8d0f0"],
    description: "Lush pink peonies bundled into a romantic cloud-like bouquet.",
    composition: "11–13 peony stems, ruscus, cotton ribbon",
    images: [
      "https://images.unsplash.com/photo-1589994160839-163cd867cfe8?w=800&q=80",
      "https://images.unsplash.com/photo-1490750967868-88df5691cc4a?w=800&q=80"
    ],
  },
  {
    _id: "4", slug: "tulip-bouquet",
    name: "Tulip Bouquet", subtitle: "Spring violet shades",
    price: 700, priceFrom: true, category: "bouquets",
    isFeatured: false, inStock: true,
    colors: ["#d0b0e0","#f5c0b0","#b0d0e0"],
    description: "Classic spring tulips in vibrant violet and lilac tones.",
    composition: "21 tulip stems, decorative paper wrap",
    images: [
      "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&q=80",
      "https://images.unsplash.com/photo-1487530811015-780b7b14ab3b?w=800&q=80"
    ],
  },
  {
    _id: "5", slug: "carnation-bouquet",
    name: "Carnation Bouquet", subtitle: "Classic without boring",
    price: 700, priceFrom: true, category: "bouquets",
    isFeatured: false, inStock: true,
    colors: ["#f0d0c0","#e8c0a0","#f5e8e0"],
    description: "Reimagined carnations in warm peach and cream tones.",
    composition: "25 carnation stems, eucalyptus, natural twine",
    images: [
      "https://images.unsplash.com/photo-1487530811015-780b7b14ab3b?w=800&q=80",
      "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=800&q=80"
    ],
  },
  {
    _id: "6", slug: "happiness-hat-box",
    name: "Happiness", subtitle: "Author's hat box",
    price: 7500, priceFrom: false, category: "boxes",
    isFeatured: false, inStock: true,
    colors: ["#f5c0b0","#e8d0c0","#f0e8d0"],
    description: "Luxury garden roses in an elegant round hat box.",
    composition: "Garden roses, spray roses, lisianthus, hat box",
    images: [
      "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=800&q=80",
      "https://images.unsplash.com/photo-1561328399-f94d2ce78679?w=800&q=80"
    ],
  },
  {
    _id: "7", slug: "sunset-composition",
    name: "Sunset", subtitle: "Bold red composition",
    price: 2500, priceFrom: false, category: "compositions",
    isFeatured: false, inStock: true,
    colors: ["#d04030","#e06040","#f09070"],
    description: "Dramatic composition in vivid sunset tones — reds, oranges, coral.",
    composition: "Red roses, tulips, spray carnations, foliage",
    images: [
      "https://images.unsplash.com/photo-1490750967868-88df5691cc4a?w=800&q=80",
      "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&q=80"
    ],
  },
  {
    _id: "8", slug: "twilight-composition",
    name: "Twilight", subtitle: "Lilac dream composition",
    price: 2500, priceFrom: false, category: "compositions",
    isFeatured: false, inStock: true,
    colors: ["#c0b0d8","#d8c8e8","#e8d8f0"],
    description: "Soft lilac and purple blooms in a loose garden-fresh style.",
    composition: "Lisianthus, sweet peas, veronica, lavender, eucalyptus",
    images: [
      "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800&q=80",
      "https://images.unsplash.com/photo-1487530811015-780b7b14ab3b?w=800&q=80"
    ],
  },
  {
    _id: "9", slug: "bridal-rose-bouquet",
    name: "Bridal Rose", subtitle: "For the most important day",
    price: 4500, priceFrom: true, category: "bridal",
    isFeatured: false, inStock: true,
    colors: ["#ffffff","#fce8e0","#f5c0b0"],
    description: "Cascading bridal bouquet of white and blush garden roses with silk ribbon.",
    composition: "White garden roses, ivory spray roses, silk ribbon, pearl pins",
    images: [
      "https://images.unsplash.com/photo-1589994160839-163cd867cfe8?w=800&q=80",
      "https://images.unsplash.com/photo-1487530811015-780b7b14ab3b?w=800&q=80"
    ],
  },
];
