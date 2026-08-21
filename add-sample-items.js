// Script to add sample menu items to localStorage (simulating admin panel adding items)
const fs = require('fs');
const path = require('path');

// Sample menu items
const sampleItems = [
  // Burgers
  { id: 1, name: 'Classic Burger', price: 199, category: 'Burgers', stock: 50, image: '🍔', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', status: 'active' },
  { id: 2, name: 'Cheese Burger', price: 229, category: 'Burgers', stock: 45, image: '🍔', imageUrl: 'https://images.unsplash.com/photo-1550547990-5343923dd5f5?w=400&h=300&fit=crop', status: 'active' },
  { id: 3, name: 'Spicy Wings', price: 249, category: 'Burgers', stock: 30, image: '🍗', imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cfd330?w=400&h=300&fit=crop', status: 'active' },
  { id: 4, name: 'Double Burger', price: 349, category: 'Burgers', stock: 25, image: '🍔', imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop', status: 'active' },
  { id: 5, name: 'Bacon Burger', price: 299, category: 'Burgers', stock: 40, image: '🥓', imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop', status: 'active' },
  
  // Sides
  { id: 6, name: 'Crispy Fries', price: 79, category: 'Sides', stock: 100, image: '🍟', imageUrl: 'https://images.unsplash.com/photo-1584084924103-e5e99ef3146e?w=400&h=300&fit=crop', status: 'active' },
  { id: 7, name: 'Loaded Fries', price: 129, category: 'Sides', stock: 60, image: '🍟', imageUrl: 'https://images.unsplash.com/photo-1626084525317-e145207a915d?w=400&h=300&fit=crop', status: 'active' },
  { id: 8, name: 'Onion Rings', price: 99, category: 'Sides', stock: 50, image: '🧅', imageUrl: 'https://images.unsplash.com/photo-1639024471694-143bc9770f01?w=400&h=300&fit=crop', status: 'active' },
  { id: 9, name: 'Cheese Fries', price: 119, category: 'Sides', stock: 55, image: '🧀', imageUrl: 'https://images.unsplash.com/photo-1584084924103-e5e99ef3146e?w=400&h=300&fit=crop', status: 'active' },
  
  // Pizza
  { id: 10, name: 'Margherita Pizza', price: 299, category: 'Pizza', stock: 35, image: '🍕', imageUrl: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop', status: 'active' },
  { id: 11, name: 'Pepperoni Pizza', price: 349, category: 'Pizza', stock: 40, image: '🍕', imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07f758?w=400&h=300&fit=crop', status: 'active' },
  { id: 12, name: 'Veggie Pizza', price: 279, category: 'Pizza', stock: 30, image: '🫒', imageUrl: 'https://images.unsplash.com/photo-1511689915289-e1ca05a2b98d?w=400&h=300&fit=crop', status: 'active' },
  { id: 13, name: 'BBQ Chicken Pizza', price: 379, category: 'Pizza', stock: 25, image: '🍗', imageUrl: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd57a4b?w=400&h=300&fit=crop', status: 'active' },
  
  // Drinks
  { id: 14, name: 'Iced Tea', price: 49, category: 'Drinks', stock: 200, image: '🧋', imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop', status: 'active' },
  { id: 15, name: 'Coca Cola', price: 59, category: 'Drinks', stock: 150, image: '🥤', imageUrl: 'https://images.unsplash.com/photo-1554866585-f87f6dd2b020?w=400&h=300&fit=crop', status: 'active' },
  { id: 16, name: 'Lemonade', price: 69, category: 'Drinks', stock: 100, image: '🍋', imageUrl: 'https://images.unsplash.com/photo-1523677350475-ab20137287ef?w=400&h=300&fit=crop', status: 'active' },
  { id: 17, name: 'Mango Shake', price: 99, category: 'Drinks', stock: 80, image: '🥭', imageUrl: 'https://images.unsplash.com/photo-1590080876471-cd94f102f59f?w=400&h=300&fit=crop', status: 'active' },
  { id: 18, name: 'Iced Coffee', price: 89, category: 'Drinks', stock: 120, image: '☕', imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=400&h=300&fit=crop', status: 'active' }
];

console.log('📝 Sample Menu Items Ready:');
console.log('==================================');
sampleItems.forEach(item => {
  console.log(`✅ ${item.image} ${item.name.padEnd(20)} - ₱${item.price} (${item.category})`);
});
console.log('==================================');
console.log(`\n📦 Total items: ${sampleItems.length}`);
console.log('\n💡 These items will be:');
console.log('   1. Available in the admin panel');
console.log('   2. Displayed on the customer menu page');
console.log('   3. Auto-synced via localStorage every 2 seconds');

// Export for use in browser console or Node.js
if (typeof window !== 'undefined') {
  // Browser environment
  window.SAMPLE_ITEMS = sampleItems;
  window.addSampleItems = function() {
    localStorage.setItem('crustburger_menu', JSON.stringify(sampleItems));
    console.log('✅ Sample items added to localStorage!');
    console.log('🔄 Reloading page to sync...');
    setTimeout(() => window.location.reload(), 1000);
  };
  console.log('📌 In browser console, run: addSampleItems()');
} else {
  // Node.js environment
  module.exports = { sampleItems };
}
