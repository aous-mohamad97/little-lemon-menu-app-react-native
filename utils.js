import { useRef, useEffect } from "react";

export const SECTION_LIST_MOCK_DATA = [
  {
    title: "Appetizers",
    data: [
      {
        id: "1",
        title: "Pasta",
        price: "10",
      },
      {
        id: "3",
        title: "Pizza",
        price: "8",
      },
    ],
  },
  {
    title: "Salads",
    data: [
      {
        id: "2",
        title: "Caesar",
        price: "2",
      },
      {
        id: "4",
        title: "Greek",
        price: "3",
      },
    ],
  },
];

export function organizeByCategories(menuItems) {
  const categoryList = ["Appetizers", "Salads", "Beverages"];

  return categoryList.map((categoryName) => {
    const itemsInCategory = menuItems
      .filter((item) => item.category === categoryName)
      .map(({ id, title, price }) => ({
        id,
        title,
        price,
      }));

    return {
      title: categoryName,
      data: itemsInCategory,
    };
  });
}

export function useSkipInitialEffect(effectCallback, dependencies = []) {
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
    } else {
      return effectCallback();
    }
  }, dependencies);
}
