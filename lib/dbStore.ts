import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_ORDERS } from "./seedData";

// Global in-memory storage fallback for runtime persistence before DB connection
const globalStore = globalThis as unknown as {
  __rumwe_products?: any[];
  __rumwe_categories?: any[];
  __rumwe_orders?: any[];
  __rumwe_inquiries?: any[];
  __rumwe_subscribers?: any[];
};

if (!globalStore.__rumwe_products) {
  globalStore.__rumwe_products = [...SEED_PRODUCTS];
}
if (!globalStore.__rumwe_categories) {
  globalStore.__rumwe_categories = [...SEED_CATEGORIES];
}
if (!globalStore.__rumwe_orders) {
  globalStore.__rumwe_orders = [...SEED_ORDERS];
}
if (!globalStore.__rumwe_inquiries) {
  globalStore.__rumwe_inquiries = [];
}
if (!globalStore.__rumwe_subscribers) {
  globalStore.__rumwe_subscribers = [];
}

export const memoryStore = {
  getProducts: () => globalStore.__rumwe_products!,
  setProducts: (prods: any[]) => {
    globalStore.__rumwe_products = prods;
  },
  getCategories: () => globalStore.__rumwe_categories!,
  setCategories: (cats: any[]) => {
    globalStore.__rumwe_categories = cats;
  },
  getOrders: () => globalStore.__rumwe_orders!,
  setOrders: (orders: any[]) => {
    globalStore.__rumwe_orders = orders;
  },
  getInquiries: () => globalStore.__rumwe_inquiries!,
  addInquiry: (inq: any) => {
    globalStore.__rumwe_inquiries!.unshift(inq);
  },
  getSubscribers: () => globalStore.__rumwe_subscribers!,
  addSubscriber: (email: string) => {
    if (!globalStore.__rumwe_subscribers!.includes(email)) {
      globalStore.__rumwe_subscribers!.push(email);
    }
  },
};
