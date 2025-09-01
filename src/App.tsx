import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Package, Tags, MessageCircle } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { FoodInventory } from './components/FoodInventory';
import { Categories } from './components/Categories';
import { AIChat } from './components/AIChat';
import { initializeLocalStorage } from './utils/localStorage';

type TabType = 'dashboard' | 'inventory' | 'categories' | 'ai';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    initializeLocalStorage();
    
    // Listen for inventory updates from AI chat
    const handleInventoryUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };
    
    window.addEventListener('inventoryUpdated', handleInventoryUpdate);
    return () => window.removeEventListener('inventoryUpdated', handleInventoryUpdate);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'ai', label: 'AI Assistant', icon: MessageCircle },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard key={refreshKey} />;
      case 'inventory':
        return <FoodInventory key={refreshKey} />;
      case 'categories':
        return <Categories key={refreshKey} />;
      case 'ai':
        return (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 mx-auto text-blue-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">🤖 AI Food Assistant</h2>
              <p className="text-gray-600 mb-6">Your intelligent inventory manager is ready! Click the chat button in the bottom-right corner to start managing your food inventory with AI.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Inventory Commands
                  </h3>
                  <ul className="text-sm text-blue-700 space-y-2">
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-400 rounded-full mr-2" />
                      "add 5 apples"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-400 rounded-full mr-2" />
                      "add maxi milk expiring tomorrow"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-400 rounded-full mr-2" />
                      "delete old bread"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-blue-400 rounded-full mr-2" />
                      "update milk quantity to 3"
                    </li>
                  </ul>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-3 flex items-center">
                    <Package className="w-4 h-4 mr-2" />
                    Smart Insights
                  </h3>
                  <ul className="text-sm text-green-700 space-y-2">
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                      "what's expiring soon?"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                      "show me stats"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                      "which category has most items?"
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                      "clear expired items"
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-yellow-800 text-sm font-medium">
                  🚀 Real-time Updates: I update your dashboard instantly when you add or remove items through chat!
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="bg-gradient-to-r from-blue-600 to-green-600 p-2 rounded-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">FoodFlow</h1>
                  <p className="text-xs text-gray-600">Inventory Dashboard</p>
                </div>
              </div>
            </div>

            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:block text-sm font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* AI Chat Component */}
      <AIChat />
    </div>
  );
}

export default App;