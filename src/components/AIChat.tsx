import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Bot, User, Sparkles } from 'lucide-react';
import { getFoodItems, getCategories, addFoodItem, updateFoodItem, deleteFoodItem } from '../utils/localStorage';
import { ChatMessage } from '../types';

export const AIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize with welcome message
    if (messages.length === 0) {
      setMessages([{
        id: '1',
        text: "👋 Hey there! I'm your smart Food Inventory Assistant! I know everything about your FoodFlow dashboard and can help you manage your inventory in real-time.\n\n🚀 Quick commands:\n• \"add 5 apples\" - I'll add them instantly!\n• \"what's expiring?\" - Get expiry alerts\n• \"show stats\" - See your inventory overview\n• \"delete old milk\" - Remove items\n\nWhat would you like to do?",
        isUser: false,
        timestamp: new Date().toISOString()
      }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getInventoryContext = () => {
    const items = getFoodItems();
    const categories = getCategories();
    
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const expiringItems = items.filter(item => {
      const expiryDate = new Date(item.expiryDate);
      return expiryDate <= nextWeek && expiryDate >= today;
    });

    const expiredItems = items.filter(item => {
      const expiryDate = new Date(item.expiryDate);
      return expiryDate < today;
    });

    const categoryStats = categories.map(cat => ({
      name: cat.name,
      count: items.filter(item => item.category === cat.name).length,
      color: cat.color
    })).sort((a, b) => b.count - a.count);

    return {
      totalItems: items.length,
      categories: categories,
      items: items,
      expiringItems: expiringItems,
      expiredItems: expiredItems,
      categoryStats: categoryStats,
      recentItems: items.slice().sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()).slice(0, 5)
    };
  };

  const parseQuantityAndUnit = (text: string) => {
    const patterns = [
      /(\d+)\s*(kg|kilograms?|kilo)/i,
      /(\d+)\s*(g|grams?)/i,
      /(\d+)\s*(l|liters?|litres?)/i,
      /(\d+)\s*(ml|milliliters?)/i,
      /(\d+)\s*(cups?)/i,
      /(\d+)\s*(pieces?|pcs?)/i,
      /(\d+)\s*(loaves?)/i,
      /(\d+)\s*(bottles?)/i,
      /(\d+)\s*(cans?)/i,
      /(\d+)/
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const quantity = parseInt(match[1]);
        let unit = 'pieces';
        
        if (match[2]) {
          const unitText = match[2].toLowerCase();
          if (unitText.includes('kg') || unitText.includes('kilo')) unit = 'kg';
          else if (unitText.includes('g') && !unitText.includes('kg')) unit = 'grams';
          else if (unitText.includes('l') && !unitText.includes('ml')) unit = 'liters';
          else if (unitText.includes('ml')) unit = 'ml';
          else if (unitText.includes('cup')) unit = 'cups';
          else if (unitText.includes('loav')) unit = 'loaves';
          else if (unitText.includes('bottle')) unit = 'bottles';
          else if (unitText.includes('can')) unit = 'cans';
          else unit = 'pieces';
        }
        
        return { quantity, unit };
      }
    }
    
    return { quantity: 1, unit: 'pieces' };
  };

  const detectCategory = (itemName: string): string => {
    const itemLower = itemName.toLowerCase();
    
    // Maxi Food items
    if (itemLower.includes('maxi')) return 'Maxi Food';
    
    // Fruits
    const fruits = ['apple', 'apples', 'banana', 'bananas', 'orange', 'oranges', 'grape', 'grapes', 
                   'strawberry', 'strawberries', 'mango', 'mangoes', 'pineapple', 'kiwi', 'peach', 'pear'];
    if (fruits.some(fruit => itemLower.includes(fruit))) return 'Fruits';
    
    // Vegetables
    const vegetables = ['carrot', 'carrots', 'tomato', 'tomatoes', 'lettuce', 'onion', 'onions', 
                       'potato', 'potatoes', 'broccoli', 'spinach', 'cucumber', 'pepper', 'peppers'];
    if (vegetables.some(veg => itemLower.includes(veg))) return 'Vegetables';
    
    // Dairy
    const dairy = ['milk', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'cottage cheese'];
    if (dairy.some(d => itemLower.includes(d))) return 'Dairy';
    
    // Meat
    const meat = ['chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'turkey', 'lamb', 'bacon'];
    if (meat.some(m => itemLower.includes(m))) return 'Meat';
    
    // Beverages
    const beverages = ['juice', 'water', 'soda', 'coffee', 'tea', 'wine', 'beer', 'smoothie'];
    if (beverages.some(b => itemLower.includes(b))) return 'Beverages';
    
    return 'Maxi Food'; // Default category
  };

  const parseExpiryDate = (text: string): string => {
    const today = new Date();
    
    if (text.includes('today')) {
      return today.toISOString().split('T')[0];
    } else if (text.includes('tomorrow')) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    } else if (text.includes('next week')) {
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      return nextWeek.toISOString().split('T')[0];
    } else if (text.includes('2 days')) {
      const twoDays = new Date(today);
      twoDays.setDate(twoDays.getDate() + 2);
      return twoDays.toISOString().split('T')[0];
    } else if (text.includes('3 days')) {
      const threeDays = new Date(today);
      threeDays.setDate(threeDays.getDate() + 3);
      return threeDays.toISOString().split('T')[0];
    } else if (text.includes('week')) {
      const oneWeek = new Date(today);
      oneWeek.setDate(oneWeek.getDate() + 7);
      return oneWeek.toISOString().split('T')[0];
    }
    
    // Default to 7 days from now
    const defaultExpiry = new Date(today);
    defaultExpiry.setDate(defaultExpiry.getDate() + 7);
    return defaultExpiry.toISOString().split('T')[0];
  };

  const processInventoryCommand = (message: string): { success: boolean; response: string; action?: string } => {
    const lowerMessage = message.toLowerCase().trim();
    
    // Enhanced ADD commands with better parsing
    const addPatterns = [
      /(?:add|create|insert)\s+(\d+)?\s*(.+?)(?:\s+expir(?:es|ing)\s+(.+?))?$/i,
      /(?:add|create|insert)\s+(.+?)(?:\s+(\d+))?(?:\s+expir(?:es|ing)\s+(.+?))?$/i
    ];

    for (const pattern of addPatterns) {
      const match = message.match(pattern);
      if (match && (lowerMessage.includes('add') || lowerMessage.includes('create') || lowerMessage.includes('insert'))) {
        let itemName = '';
        let quantity = 1;
        let unit = 'pieces';
        let expiryDate = '';

        if (match[1] && !isNaN(parseInt(match[1]))) {
          // Pattern: "add 5 apples"
          quantity = parseInt(match[1]);
          itemName = match[2].trim();
          expiryDate = match[3] || '';
        } else {
          // Pattern: "add apples" or "add apples 5"
          itemName = match[1].trim();
          if (match[2] && !isNaN(parseInt(match[2]))) {
            quantity = parseInt(match[2]);
          }
          expiryDate = match[3] || '';
        }

        // Parse quantity and unit from item name
        const quantityUnit = parseQuantityAndUnit(itemName);
        if (quantityUnit.quantity > 1) {
          quantity = quantityUnit.quantity;
          unit = quantityUnit.unit;
          // Remove quantity/unit from item name
          itemName = itemName.replace(/\d+\s*(kg|g|l|ml|cups?|pieces?|pcs?|loaves?|bottles?|cans?)/i, '').trim();
        }

        const category = detectCategory(itemName);
        const finalExpiryDate = expiryDate ? parseExpiryDate(expiryDate) : parseExpiryDate('week');

        try {
          const newItem = addFoodItem({
            name: itemName.charAt(0).toUpperCase() + itemName.slice(1),
            quantity: quantity,
            unit: unit,
            expiryDate: finalExpiryDate,
            category: category
          });

          // Trigger dashboard refresh
          window.dispatchEvent(new CustomEvent('inventoryUpdated'));

          return {
            success: true,
            response: `✅ Added ${quantity} ${unit} of ${newItem.name} to your inventory!\n📂 Category: ${category}\n📅 Expires: ${finalExpiryDate}\n\nYour dashboard has been updated in real-time!`,
            action: 'add_item'
          };
        } catch (error) {
          return {
            success: false,
            response: `❌ Oops! I couldn't add "${itemName}". Please try again or add it manually through the Inventory tab.`
          };
        }
      }
    }

    // Enhanced DELETE commands
    const deletePatterns = [
      /(?:delete|remove|clear)\s+(.+?)$/i,
      /(?:get rid of|throw away)\s+(.+?)$/i
    ];

    for (const pattern of deletePatterns) {
      const match = message.match(pattern);
      if (match) {
        const itemName = match[1].toLowerCase().trim();
        const items = getFoodItems();
        const itemsToDelete = items.filter(item => 
          item.name.toLowerCase().includes(itemName) ||
          itemName.includes(item.name.toLowerCase())
        );
        
        if (itemsToDelete.length === 1) {
          deleteFoodItem(itemsToDelete[0].id);
          window.dispatchEvent(new CustomEvent('inventoryUpdated'));
          return {
            success: true,
            response: `🗑️ Removed "${itemsToDelete[0].name}" from your inventory! Your dashboard has been updated.`,
            action: 'delete_item'
          };
        } else if (itemsToDelete.length > 1) {
          const itemsList = itemsToDelete.map(item => `• ${item.name}`).join('\n');
          return {
            success: false,
            response: `🤔 I found multiple items matching "${match[1]}":\n${itemsList}\n\nPlease be more specific or delete them manually from the Inventory tab.`
          };
        } else {
          return {
            success: false,
            response: `❌ I couldn't find "${match[1]}" in your inventory. Check the Inventory tab to see all your items.`
          };
        }
      }
    }

    // UPDATE commands
    const updatePattern = /(?:update|change|modify)\s+(.+?)\s+(?:to|with)\s+(.+?)$/i;
    const updateMatch = message.match(updatePattern);
    if (updateMatch) {
      const itemName = updateMatch[1].toLowerCase().trim();
      const newInfo = updateMatch[2].trim();
      const items = getFoodItems();
      const itemToUpdate = items.find(item => item.name.toLowerCase().includes(itemName));
      
      if (itemToUpdate) {
        const updates: any = {};
        
        // Parse what to update
        if (newInfo.match(/\d+/)) {
          const quantityUnit = parseQuantityAndUnit(newInfo);
          updates.quantity = quantityUnit.quantity;
          if (quantityUnit.unit !== 'pieces') updates.unit = quantityUnit.unit;
        }
        
        if (newInfo.includes('expir')) {
          updates.expiryDate = parseExpiryDate(newInfo);
        }
        
        updateFoodItem(itemToUpdate.id, updates);
        window.dispatchEvent(new CustomEvent('inventoryUpdated'));
        
        return {
          success: true,
          response: `✅ Updated "${itemToUpdate.name}"! Changes applied to your inventory.`,
          action: 'update_item'
        };
      } else {
        return {
          success: false,
          response: `❌ Couldn't find "${updateMatch[1]}" to update. Try being more specific!`
        };
      }
    }

    return { success: false, response: '' };
  };

  const generateKnowledgeResponse = (userMessage: string, context: any): string => {
    const lowerMessage = userMessage.toLowerCase();

    // System knowledge responses
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do') || lowerMessage.includes('commands')) {
      return `🤖 I'm your complete FoodFlow assistant! Here's what I can do:\n\n📦 **Inventory Management:**\n• Add: "add 5 apples", "add milk expiring tomorrow"\n• Remove: "delete old bread", "remove expired items"\n• Update: "change milk quantity to 3"\n\n📊 **Smart Insights:**\n• "what's expiring soon?" - Get expiry alerts\n• "show me stats" - Inventory overview\n• "which category has most items?"\n• "what did I add recently?"\n\n🎯 **Quick Actions:**\n• "clear expired items"\n• "show maxi food items"\n• "list all categories"\n\nI update your dashboard in real-time! Just ask naturally! 🚀`;
    }

    if (lowerMessage.includes('expir')) {
      if (context.expiringItems.length === 0 && context.expiredItems.length === 0) {
        return "🎉 Awesome! No items are expiring soon. Your inventory is perfectly fresh! Keep up the great management! 👏";
      } else {
        let response = '';
        if (context.expiredItems.length > 0) {
          const expiredList = context.expiredItems.map(item => `• ${item.name} (expired ${item.expiryDate})`).join('\n');
          response += `🚨 **EXPIRED ITEMS** (${context.expiredItems.length}):\n${expiredList}\n\n`;
        }
        if (context.expiringItems.length > 0) {
          const expiringList = context.expiringItems.map(item => `• ${item.name} (expires ${item.expiryDate})`).join('\n');
          response += `⚠️ **EXPIRING SOON** (${context.expiringItems.length}):\n${expiringList}\n\n`;
        }
        response += "💡 Want me to remove expired items? Just say 'delete expired items'!";
        return response;
      }
    }

    if (lowerMessage.includes('stats') || lowerMessage.includes('overview') || lowerMessage.includes('summary')) {
      const topCategory = context.categoryStats[0];
      return `📊 **Your Inventory Stats:**\n\n📦 Total Items: ${context.totalItems}\n📂 Categories: ${context.categories.length}\n🏆 Top Category: ${topCategory?.name || 'None'} (${topCategory?.count || 0} items)\n⚠️ Expiring Soon: ${context.expiringItems.length}\n🚨 Expired: ${context.expiredItems.length}\n\n${context.totalItems > 0 ? '🎯 Your inventory is well-organized!' : '🆕 Start by adding some items!'}`;
    }

    if (lowerMessage.includes('categories') || lowerMessage.includes('category')) {
      if (context.categoryStats.length === 0) {
        return "📂 No categories found! The system comes with pre-loaded categories like Fruits, Vegetables, Dairy, Meat, Beverages, and Maxi Food. Add some items to see them in action!";
      }
      const categoryList = context.categoryStats
        .map(cat => `• ${cat.name}: ${cat.count} items`)
        .join('\n');
      return `📂 **Your Categories:**\n${categoryList}\n\n💡 Tip: I auto-categorize items when you add them! Try "add 3 bananas" and watch the magic! ✨`;
    }

    if (lowerMessage.includes('recent') || lowerMessage.includes('latest') || lowerMessage.includes('last added')) {
      if (context.recentItems.length === 0) {
        return "📝 No recent additions! Ready to add your first item? Try saying 'add 5 apples' and I'll add them instantly! 🚀";
      }
      const recentList = context.recentItems.map(item => `• ${item.name} (${item.quantity} ${item.unit}) - added ${item.addedDate}`).join('\n');
      return `📝 **Recently Added:**\n${recentList}\n\n🎯 Great job keeping your inventory updated!`;
    }

    if (lowerMessage.includes('maxi')) {
      const maxiItems = context.items.filter(item => item.category === 'Maxi Food' || item.name.toLowerCase().includes('maxi'));
      if (maxiItems.length === 0) {
        return "🏪 No Maxi Food items yet! Want to add some? Try:\n• 'add maxi premium tomatoes'\n• 'add maxi fresh milk'\n• 'add maxi whole grain bread'\n\nI'll categorize them automatically! 🛒";
      } else {
        const maxiList = maxiItems.map(item => `• ${item.name} (${item.quantity} ${item.unit}) - expires ${item.expiryDate}`).join('\n');
        return `🏪 **Your Maxi Food Items:**\n${maxiList}\n\n💡 Maxi Food quality guaranteed! Need to add more? Just ask! 🛒`;
      }
    }

    if (lowerMessage.includes('search') || lowerMessage.includes('find')) {
      const searchTerm = message.replace(/(?:search|find)\s+(?:for\s+)?/i, '').trim();
      const foundItems = context.items.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      if (foundItems.length === 0) {
        return `🔍 No items found matching "${searchTerm}". Want me to add it? Just say "add ${searchTerm}"! 🚀`;
      } else {
        const foundList = foundItems.map(item => `• ${item.name} (${item.quantity} ${item.unit}) - ${item.category}`).join('\n');
        return `🔍 **Found ${foundItems.length} items matching "${searchTerm}":**\n${foundList}`;
      }
    }

    if (lowerMessage.includes('clear') && lowerMessage.includes('expired')) {
      const expiredItems = context.expiredItems;
      if (expiredItems.length === 0) {
        return "✨ No expired items to clear! Your inventory is fresh and well-maintained! 🎉";
      } else {
        expiredItems.forEach(item => deleteFoodItem(item.id));
        window.dispatchEvent(new CustomEvent('inventoryUpdated'));
        return `🗑️ Cleared ${expiredItems.length} expired items from your inventory! Your dashboard is now updated and fresh! ✨`;
      }
    }

    // Dashboard feature explanations
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('features')) {
      return `🎛️ **FoodFlow Dashboard Features:**\n\n📊 **Dashboard Tab:** Real-time stats, charts, and expiry alerts\n📦 **Inventory Tab:** Full CRUD operations for food items\n📂 **Categories Tab:** Manage and organize item categories\n🤖 **AI Assistant:** That's me! I help with everything!\n\n💡 **Pro Tips:**\n• I update everything in real-time\n• Use natural language with me\n• I auto-categorize items smartly\n• Charts update instantly when you add items\n\nWhat would you like to explore? 🚀`;
    }

    if (lowerMessage.includes('chart') || lowerMessage.includes('graph')) {
      return `📊 **Your Charts Show:**\n\n📈 **Bar Chart:** Items per category (visual comparison)\n🥧 **Pie Chart:** Category distribution (percentage view)\n\n🎯 Both charts update instantly when you add/remove items! Try adding some items and watch the magic happen! ✨\n\nCurrently showing: ${context.categoryStats.filter(c => c.count > 0).length} active categories`;
    }

    // Contextual responses based on inventory state
    if (context.totalItems === 0) {
      return "🆕 Your inventory is empty! Let's get started! Try:\n• 'add 5 apples'\n• 'add maxi premium milk'\n• 'add chicken expiring in 3 days'\n\nI'll organize everything automatically! 🚀";
    }

    if (context.totalItems < 5) {
      return `📦 You have ${context.totalItems} items so far! Building up nicely! 💪\n\n🎯 **Quick suggestions:**\n• Add some fruits: "add 3 bananas"\n• Stock up dairy: "add maxi fresh milk"\n• Get vegetables: "add 2 kg carrots"\n\nI'll handle all the categorization! What's next? 🛒`;
    }

    // Default intelligent responses
    const responses = [
      `🎯 You have ${context.totalItems} items across ${context.categories.length} categories! ${context.expiringItems.length > 0 ? `⚠️ ${context.expiringItems.length} expiring soon.` : '✅ Nothing expires soon!'}\n\nNeed help? Try "add 3 oranges" or "what's expiring?"`,
      
      `📊 Your top category is ${context.categoryStats[0]?.name || 'None'} with ${context.categoryStats[0]?.count || 0} items! 🏆\n\n💡 Want to add more? I can help! Try "add maxi tomatoes" or "add 2 liters milk"`,
      
      `🤖 I'm here to make inventory management super easy! I can add items instantly, check expiry dates, and keep your dashboard updated in real-time!\n\n🚀 Try: "add 4 apples expiring tomorrow" and watch me work!`,
      
      `📈 Your inventory is ${context.totalItems > 10 ? 'well-stocked' : 'growing'}! ${context.recentItems.length > 0 ? `Last added: ${context.recentItems[0].name}` : ''}\n\n💬 Ask me anything about your food items or say "add [item]" to expand your inventory!`
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsLoading(true);

    try {
      const context = getInventoryContext();
      
      // First check if it's an inventory command
      const commandResult = processInventoryCommand(currentInput);
      if (commandResult.success) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: commandResult.response,
          isUser: false,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
        return;
      }

      // Try API call for complex queries
      try {
        const systemPrompt = `You are a Food Inventory Assistant for FoodFlow dashboard. You have complete knowledge of the system:

CURRENT INVENTORY STATE:
- Total Items: ${context.totalItems}
- Categories: ${context.categories.map(c => c.name).join(', ')}
- Items: ${context.items.map(i => `${i.name} (${i.quantity} ${i.unit}, expires ${i.expiryDate})`).join(', ')}
- Expiring Soon: ${context.expiringItems.map(i => i.name).join(', ') || 'None'}
- Top Category: ${context.categoryStats[0]?.name || 'None'} (${context.categoryStats[0]?.count || 0} items)

SYSTEM FEATURES YOU KNOW:
- Dashboard: Real-time stats, charts (bar & pie), expiry alerts
- Inventory: Full CRUD operations, search, filtering
- Categories: 6 pre-loaded (Vegetables, Fruits, Beverages, Maxi Food, Dairy, Meat)
- AI Assistant: Real-time inventory management via chat
- Charts: Auto-update when items added/removed
- Local Storage: All data persists locally
- Mobile Responsive: Works on all devices

PERSONALITY: Be concise, helpful, and enthusiastic! Use emojis appropriately. Always offer actionable next steps.

User question: ${currentInput}

Respond in 1-2 sentences with specific inventory insights and actionable suggestions.`;

        const formData = new FormData();
        formData.append('message', systemPrompt);

        const response = await fetch('https://gemini-2-5-pro-by-google-ai-for-reasoning-coding-science.p.rapidapi.com/gemini-25/chat', {
          method: 'POST',
          headers: {
            'x-rapidapi-key': import.meta.env.VITE_RAPIDAPI_KEY,
            'x-rapidapi-host': 'gemini-2-5-pro-by-google-ai-for-reasoning-coding-science.p.rapidapi.com'
          },
          body: formData
        });

        if (response.ok) {
          const data = await response.json();
          const aiMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            text: data.response || generateKnowledgeResponse(currentInput, context),
            isUser: false,
            timestamp: new Date().toISOString()
          };
          setMessages(prev => [...prev, aiMessage]);
        } else {
          throw new Error('API call failed');
        }
      } catch (apiError) {
        // Fallback to enhanced local responses
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: generateKnowledgeResponse(currentInput, context),
          isUser: false,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: "🤖 I'm having a moment, but I can still help! Try commands like 'add 5 apples' or 'what's expiring?' - I'll manage your inventory perfectly! 💪",
        isUser: false,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickCommands = [
    { text: "add 5 apples", icon: "🍎" },
    { text: "what's expiring?", icon: "⏰" },
    { text: "show stats", icon: "📊" },
    { text: "add maxi milk", icon: "🥛" }
  ];

  return (
    <>
      {/* Enhanced Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-40 group"
        >
          <div className="relative">
            <MessageCircle className="w-6 h-6" />
            <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
          </div>
          <div className="absolute -top-12 right-0 bg-gray-900 text-white px-3 py-1 rounded-lg text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
            AI Assistant 🤖
          </div>
        </button>
      )}

      {/* Enhanced Chat Widget */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 max-w-[90vw] bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
          {/* Enhanced Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Bot className="w-5 h-5" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              </div>
              <div>
                <h3 className="font-semibold">AI Food Assistant</h3>
                <p className="text-xs text-blue-100">Real-time inventory expert</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Commands */}
          <div className="p-3 bg-gray-50 border-b border-gray-200">
            <p className="text-xs text-gray-600 mb-2">Quick commands:</p>
            <div className="flex flex-wrap gap-1">
              {quickCommands.map((cmd, index) => (
                <button
                  key={index}
                  onClick={() => setInputValue(cmd.text)}
                  className="text-xs bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 px-2 py-1 rounded-md transition-colors duration-200"
                >
                  {cmd.icon} {cmd.text}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="h-80 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
            {messages.map(message => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[85%] ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`p-2 rounded-full ${message.isUser ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-white border-2 border-blue-200'}`}>
                    {message.isUser ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <div
                    className={`p-3 rounded-lg shadow-sm ${
                      message.isUser
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                    <p className={`text-xs mt-1 ${message.isUser ? 'text-blue-100' : 'text-gray-500'}`}>
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2 max-w-[85%]">
                  <div className="p-2 rounded-full bg-white border-2 border-blue-200">
                    <Bot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Enhanced Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Try: 'add 5 apples' or 'what's expiring?'"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white p-2 rounded-lg transition-all duration-200"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 flex items-center">
              <Sparkles className="w-3 h-3 mr-1 text-purple-500" />
              I update your dashboard in real-time! Try adding items!
            </p>
          </div>
        </div>
      )}
    </>
  );
};