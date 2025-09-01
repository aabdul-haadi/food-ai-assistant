import { FoodItem, Category } from '../types';
import { sampleCategories, sampleFoodItems } from './sampleData';

const FOOD_ITEMS_KEY = 'foodInventory_items';
const CATEGORIES_KEY = 'foodInventory_categories';

export const initializeLocalStorage = (): void => {
  if (!localStorage.getItem(CATEGORIES_KEY)) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(sampleCategories));
  }
  if (!localStorage.getItem(FOOD_ITEMS_KEY)) {
    localStorage.setItem(FOOD_ITEMS_KEY, JSON.stringify(sampleFoodItems));
  }
};

// Categories operations
export const getCategories = (): Category[] => {
  const stored = localStorage.getItem(CATEGORIES_KEY);
  return stored ? JSON.parse(stored) : sampleCategories;
};

export const saveCategories = (categories: Category[]): void => {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
};

export const addCategory = (category: Omit<Category, 'id'>): Category => {
  const categories = getCategories();
  const newCategory: Category = {
    ...category,
    id: Date.now().toString()
  };
  categories.push(newCategory);
  saveCategories(categories);
  return newCategory;
};

export const updateCategory = (id: string, updates: Partial<Category>): void => {
  const categories = getCategories();
  const index = categories.findIndex(cat => cat.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...updates };
    saveCategories(categories);
  }
};

export const deleteCategory = (id: string): void => {
  const categories = getCategories().filter(cat => cat.id !== id);
  saveCategories(categories);
};

// Food items operations
export const getFoodItems = (): FoodItem[] => {
  const stored = localStorage.getItem(FOOD_ITEMS_KEY);
  return stored ? JSON.parse(stored) : sampleFoodItems;
};

export const saveFoodItems = (items: FoodItem[]): void => {
  localStorage.setItem(FOOD_ITEMS_KEY, JSON.stringify(items));
};

export const addFoodItem = (item: Omit<FoodItem, 'id' | 'addedDate'>): FoodItem => {
  const items = getFoodItems();
  const newItem: FoodItem = {
    ...item,
    id: Date.now().toString(),
    addedDate: new Date().toISOString().split('T')[0]
  };
  items.push(newItem);
  saveFoodItems(items);
  return newItem;
};

export const updateFoodItem = (id: string, updates: Partial<FoodItem>): void => {
  const items = getFoodItems();
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates };
    saveFoodItems(items);
  }
};

export const deleteFoodItem = (id: string): void => {
  const items = getFoodItems().filter(item => item.id !== id);
  saveFoodItems(items);
};