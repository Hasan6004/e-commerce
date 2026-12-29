type CategoriesArr = {
  category: string;
  img: string;
  enCategory: string;
};

export const categories: CategoriesArr[] = [
  { category: "کتاب", img: "/images/books-cat.jpg", enCategory: "book" },
  {
    category: "لوازم تحریر",
    img: "/images/tahrir-cat.jpg",
    enCategory: "stationery",
  },
  { category: "لپ تاپ", img: "/images/laptop-cat.jpg", enCategory: "laptop" },
  { category: "موبایل", img: "/images/mobile-cat.jpg", enCategory: "mobile" },
  {
    category: "لوازم دیجیتال",
    img: "/images/digital-cat.jpg",
    enCategory: "digital",
  },
  {
    category: "پوشاک",
    img: "/images/clothes-cat.jpg",
    enCategory: "clothes",
  },
  {
    category: "کفش",
    img: "/images/shoes-cat.webp",
    enCategory: "shoes",
  },
  {
    category: "لوازم خانگی",
    img: "/images/home-appliance-cat.jpg",
    enCategory: "home_appliance",
  },
];
