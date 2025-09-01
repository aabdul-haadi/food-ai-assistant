import { FoodItem, Category } from '../types';

export const sampleCategories: Category[] = [
  { id: '1', name: 'Vegetables', icon: 'Carrot', color: 'bg-green-500' },
  { id: '2', name: 'Fruits', icon: 'Apple', color: 'bg-red-500' },
  { id: '3', name: 'Beverages', icon: 'Coffee', color: 'bg-blue-500' },
  { id: '4', name: 'Maxi Food', icon: 'ShoppingBag', color: 'bg-purple-500' },
  { id: '5', name: 'Dairy', icon: 'Milk', color: 'bg-yellow-500' },
  { id: '6', name: 'Meat', icon: 'Beef', color: 'bg-orange-500' },
];

export const sampleFoodItems: FoodItem[] = [
  {
    id: '1',
    name: 'Maxi Premium Tomatoes',
    quantity: 12,
    unit: 'pieces',
    expiryDate: '2025-02-15',
    category: 'Maxi Food',
    addedDate: '2025-01-10'
  },
  {
    id: '2',
    name: 'Maxi Fresh Milk',
    quantity: 3,
    unit: 'liters',
    expiryDate: '2025-01-25',
    category: 'Maxi Food',
    addedDate: '2025-01-12'
  },
  {
    id: '3',
    name: 'Maxi Whole Grain Bread',
    quantity: 2,
    unit: 'loaves',
    expiryDate: '2025-01-22',
    category: 'Maxi Food',
    addedDate: '2025-01-14'
  },
  {
    id: '4',
    name: 'Organic Carrots',
    quantity: 8,
    unit: 'pieces',
    expiryDate: '2025-02-01',
    category: 'Vegetables',
    addedDate: '2025-01-08'
  },
  {
    id: '5',
    name: 'Fresh Apples',
    quantity: 15,
    unit: 'pieces',
    expiryDate: '2025-01-30',
    category: 'Fruits',
    addedDate: '2025-01-09'
  },
  {
    id: '6',
    name: 'Orange Juice',
    quantity: 2,
    unit: 'liters',
    expiryDate: '2025-01-28',
    category: 'Beverages',
    addedDate: '2025-01-11'
  },
  {
    id: '7',
    name: 'Greek Yogurt',
    quantity: 6,
    unit: 'cups',
    expiryDate: '2025-01-26',
    category: 'Dairy',
    addedDate: '2025-01-13'
  },
  {
    id: '8',
    name: 'Chicken Breast',
    quantity: 4,
    unit: 'pieces',
    expiryDate: '2025-01-24',
    category: 'Meat',
    addedDate: '2025-01-15'
  }
];