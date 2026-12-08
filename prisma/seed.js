require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL || "",
});
const prisma = new PrismaClient({ adapter });

const categories = [
  { id: 1, name: "Fruits & Vegetables", slug: "fruits-vegetables", description: "Farm fresh fruits, crisp greens and organic vegetables handpicked daily.", image: "/image/product-bananas.jpg", bg: "#f0fdf4" },
  { id: 2, name: "Groceries", slug: "groceries", description: "Kitchen staples, premium rice, cooking oils, grains, and flour.", image: "/image/product-rice.jpg", bg: "#fefce8" },
  { id: 3, name: "Beverages", slug: "beverages", description: "Fresh local milk, specialty Rwandan highland coffee, tea, and juices.", image: "/image/product-milk.jpg", bg: "#eff6ff" },
  { id: 4, name: "Household", slug: "household", description: "Quality cooking essentials, cleaning supplies, and kitchen provisions.", image: "/image/product-oil.jpg", bg: "#f5f3ff" },
  { id: 5, name: "Personal Care", slug: "personal-care", description: "Organic soaps, skin hydration, and everyday personal essentials.", image: "/image/product-lettuce.jpg", bg: "#fdf2f8" },
  { id: 6, name: "Snacks & Sweets", slug: "snacks-sweets", description: "Roasted nuts, healthy dried fruits, and artisanal treats.", image: "/image/product-tomatoes.jpg", bg: "#fff7ed" },
];

const products = [
  {
    id: 1,
    name: "Bananas (1kg)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 1800,
    priceDisplay: "RWF 1,800",
    rating: 4.8,
    reviews: 124,
    fresh: true,
    image: "/image/product-bananas.jpg",
    bg: "#fef9c3",
    description: "Naturally sweet, farm-fresh ripe Rwandan yellow bananas. Sourced directly from local farmers in Eastern Province.",
    unit: "1 kg (approx. 6-8 pieces)",
    origin: "Rwamagana, Rwanda",
    inStock: true,
    stockCount: 85,
    featured: true,
  },
  {
    id: 2,
    name: "Tomatoes (1kg)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 2500,
    priceDisplay: "RWF 2,500",
    rating: 4.7,
    reviews: 98,
    fresh: true,
    image: "/image/product-tomatoes.jpg",
    bg: "#fef2f2",
    description: "Firm, sun-ripened red plum tomatoes. Perfect for preparing traditional Rwandan stews and fresh salsa.",
    unit: "1 kg (approx. 7-9 pieces)",
    origin: "Bugesera, Rwanda",
    inStock: true,
    stockCount: 60,
    featured: true,
  },
  {
    id: 3,
    name: "Crisp Lettuce (1pc)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 1200,
    priceDisplay: "RWF 1,200",
    rating: 4.6,
    reviews: 76,
    fresh: true,
    image: "/image/product-lettuce.jpg",
    bg: "#f0fdf4",
    description: "Hydroponically grown crisp green lettuce head, harvested same-day for maximum crunch.",
    unit: "1 whole head",
    origin: "Musanze, Rwanda",
    inStock: true,
    stockCount: 40,
    featured: true,
  },
  {
    id: 4,
    name: "Rwanda Fresh Milk (1L)",
    categoryId: 3,
    categoryName: "Beverages",
    categorySlug: "beverages",
    price: 1600,
    priceDisplay: "RWF 1,600",
    rating: 4.9,
    reviews: 142,
    fresh: false,
    image: "/image/product-milk.jpg",
    bg: "#f0f9ff",
    description: "100% pure Rwandan whole milk, pasteurized for safety while retaining rich creaminess.",
    unit: "1 Litre bottle",
    origin: "Gicumbi, Rwanda",
    inStock: true,
    stockCount: 95,
    featured: true,
  },
  {
    id: 5,
    name: "Pure Vegetable Oil (1L)",
    categoryId: 2,
    categoryName: "Groceries",
    categorySlug: "groceries",
    price: 3200,
    priceDisplay: "RWF 3,200",
    rating: 4.5,
    reviews: 54,
    fresh: false,
    image: "/image/product-oil.jpg",
    bg: "#fefce8",
    description: "Triple-refined pure vegetable cooking oil, cholesterol-free and ideal for daily frying and sautéing.",
    unit: "1 Litre bottle",
    origin: "Kigali, Rwanda",
    inStock: true,
    stockCount: 110,
    featured: true,
  },
  {
    id: 6,
    name: "Premium Rwanda Rice (2kg)",
    categoryId: 2,
    categoryName: "Groceries",
    categorySlug: "groceries",
    price: 4500,
    priceDisplay: "RWF 4,500",
    rating: 4.8,
    reviews: 89,
    fresh: false,
    image: "/image/product-rice.jpg",
    bg: "#f5f5f0",
    description: "Aromatic long-grain white rice grown in Bugarama marshlands. Non-sticky, fluffy texture when cooked.",
    unit: "2 kg sealed bag",
    origin: "Bugarama Valley, Rwanda",
    inStock: true,
    stockCount: 75,
    featured: true,
  },
  {
    id: 7,
    name: "Organic Hass Avocados (1kg)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 2200,
    priceDisplay: "RWF 2,200",
    rating: 4.9,
    reviews: 110,
    fresh: true,
    image: "/image/product-avocado.jpg",
    bg: "#f0fdf4",
    description: "Rich, creamy organic Hass avocados with dark pebbled skin. Perfect for salads and healthy fats.",
    unit: "1 kg (approx. 4-5 avocados)",
    origin: "Rwamagana, Rwanda",
    inStock: true,
    stockCount: 50,
    featured: true,
  },
  {
    id: 8,
    name: "Fresh Farm Carrots (1kg)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 1900,
    priceDisplay: "RWF 1,900",
    rating: 4.6,
    reviews: 65,
    fresh: true,
    image: "/image/product-carrots.jpg",
    bg: "#fff7ed",
    description: "Crunchy, sweet orange carrots harvested from rich volcanic soils in Northern Rwanda.",
    unit: "1 kg bunch",
    origin: "Musanze, Rwanda",
    inStock: true,
    stockCount: 45,
    featured: true,
  },
  {
    id: 9,
    name: "Crisp Gala Apples (1kg)",
    categoryId: 1,
    categoryName: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    price: 3800,
    priceDisplay: "RWF 3,800",
    rating: 4.7,
    reviews: 82,
    fresh: true,
    image: "/image/product-apples.jpg",
    bg: "#fef2f2",
    description: "Sweet, juicy red gala apples with crisp bite. Packed with natural antioxidants.",
    unit: "1 kg (approx. 5-6 apples)",
    origin: "Highland Orchards",
    inStock: true,
    stockCount: 38,
    featured: true,
  },
  {
    id: 10,
    name: "Murano Single Origin Coffee (340g)",
    categoryId: 3,
    categoryName: "Beverages",
    categorySlug: "beverages",
    price: 6500,
    priceDisplay: "RWF 6,500",
    rating: 5.0,
    reviews: 135,
    fresh: false,
    image: "/image/product-coffee.jpg",
    bg: "#fdf8f3",
    description: "Award-winning Rwandan Arabica Bourbon coffee beans from Nyamasheke. Notes of red berries and cocoa aroma.",
    unit: "340g bag (Whole Bean / Ground)",
    origin: "Nyamasheke, Lake Kivu, Rwanda",
    inStock: true,
    stockCount: 65,
    featured: true,
  },
];

async function main() {
  console.log("Seeding categories...");
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  console.log("Seeding products...");
  for (const prod of products) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: prod,
      create: prod,
    });
  }

  console.log("Synchronizing sequence counters...");
  try {
    await prisma.$executeRawUnsafe(
      'SELECT setval(pg_get_serial_sequence(\'"Category"\', \'id\'), coalesce(max(id), 0) + 1, false) FROM "Category";'
    );
    await prisma.$executeRawUnsafe(
      'SELECT setval(pg_get_serial_sequence(\'"Product"\', \'id\'), coalesce(max(id), 0) + 1, false) FROM "Product";'
    );
  } catch (seqErr) {
    console.warn("Sequence sync notice:", seqErr.message);
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
