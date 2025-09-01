import React, { useState, useEffect } from 'react';
import { Search, Package, Clock, TrendingUp } from 'lucide-react';
import { Chart } from './Chart';
import { getFoodItems, getCategories } from '../utils/localStorage';
import { FoodItem, Category } from '../types';

export const Dashboard: React.FC = () => {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState<FoodItem[]>([]);

  useEffect(() => {
    const items = getFoodItems();
    const cats = getCategories();
    setFoodItems(items);
    setCategories(cats);
    setFilteredItems(items);
  }, []);

  useEffect(() => {
    const filtered = foodItems.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredItems(filtered);
  }, [searchTerm, foodItems]);

  const getCategoryData = () => {
    const categoryMap = new Map();
    foodItems.forEach(item => {
      const category = categories.find(cat => cat.name === item.category);
      const key = item.category;
      categoryMap.set(key, (categoryMap.get(key) || 0) + 1);
    });

    return Array.from(categoryMap.entries()).map(([name, count]) => {
      const category = categories.find(cat => cat.name === name);
      return {
        label: name,
        value: count,
        color: category?.color || 'bg-gray-500'
      };
    });
  };

  const getExpiringItems = () => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return foodItems.filter(item => {
      const expiryDate = new Date(item.expiryDate);
      return expiryDate <= nextWeek && expiryDate >= today;
    });
  };

  const expiringItems = getExpiringItems();
  const totalItems = foodItems.length;
  const totalCategories = categories.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-1">Manage your food inventory efficiently</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-80"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Total Items</p>
              <p className="text-3xl font-bold">{totalItems}</p>
            </div>
            <Package className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">Categories</p>
              <p className="text-3xl font-bold">{totalCategories}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100">Expiring Soon</p>
              <p className="text-3xl font-bold">{expiringItems.length}</p>
            </div>
            <Clock className="w-12 h-12 text-orange-200" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chart
          data={getCategoryData()}
          type="bar"
          title="Items by Category"
        />
        <Chart
          data={getCategoryData()}
          type="pie"
          title="Category Distribution"
        />
      </div>

      {/* Recent Items & Expiring Soon */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Items */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Additions</h3>
          <div className="space-y-3">
            {filteredItems
              .slice()
              .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
              .slice(0, 5)
              .map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{item.quantity} {item.unit}</p>
                    <p className="text-xs text-gray-500">{item.addedDate}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Expiring Soon</h3>
          <div className="space-y-3">
            {expiringItems.length > 0 ? (
              expiringItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600">{item.expiryDate}</p>
                    <p className="text-xs text-gray-500">{item.quantity} {item.unit}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No items expiring soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};