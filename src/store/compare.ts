"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const MAX_COMPARE_ITEMS = 4;

export interface CompareItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  specs: string;
  avgRating: number;
}

interface CompareState {
  items: CompareItem[];
  addItem: (item: CompareItem) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        set((state) => {
          if (state.items.some((i) => i.productId === item.productId)) return state;
          if (state.items.length >= MAX_COMPARE_ITEMS) return state;
          return { items: [...state.items, item] };
        });
      },
      removeItem: (productId) => {
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) }));
      },
      clear: () => set({ items: [] }),
    }),
    { name: "techshop-compare" }
  )
);
