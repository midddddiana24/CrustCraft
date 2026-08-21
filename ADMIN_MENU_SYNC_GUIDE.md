# Admin Menu Setup & Customer Sync Guide

## 🎯 Overview

The CrustCraft system automatically syncs menu items from the admin panel to the customer menu page. Any items added or modified in the admin panel are instantly visible to customers within 2 seconds.

## 📋 Quick Start

### Step 1: Access Admin Panel

- Navigate to: `http://localhost:5175/admin` (or `http://localhost:5174/admin`)
- Make sure you're logged in as an admin user

### Step 2: Go to Menu Items Tab

- Click the "Menu Items" tab in the admin sidebar
- You'll see the "Add New Menu Item" form at the top

### Step 3: Two Ways to Add Items

#### Option A: Load Sample Items (Recommended First Time)

1. Click the **"Load Examples"** button (purple button with ⚡ icon)
2. This will load 18 sample items including:
   - 5 **Burgers** (Classic, Cheese, Spicy Wings, Double, Bacon)
   - 4 **Sides** (Fries, Loaded Fries, Onion Rings, Cheese Fries)
   - 4 **Pizzas** (Margherita, Pepperoni, Veggie, BBQ Chicken)
   - 5 **Drinks** (Iced Tea, Coca Cola, Lemonade, Mango Shake, Iced Coffee)
3. The page refreshes and displays all items

#### Option B: Add Individual Items

1. Fill in the form fields:
   - **Item Name**: Enter the item name (e.g., "Deluxe Burger")
   - **Price**: Enter the price in ₱ (e.g., 299)
   - **Category**: Enter category name (e.g., "Burgers", "Sides", "Drinks", "Pizza")
   - **Stock**: Enter available quantity (e.g., 50)
   - _(Optional: Image emoji field)_
2. Click the **"Add"** button
3. Item appears in the grid below instantly

## 🔄 Automatic Sync to Customer Page

**How It Works:**

```
Admin Panel (Adds Item)
    ↓
localStorage['crustburger_menu']
    ↓
MenuPage.jsx (Polling Every 2s)
    ↓
Customer Menu Page Updates
```

### Timeline

- **Admin adds/edits item** → Stored in localStorage
- **2-second delay** → MenuPage component detects change
- **Instant update** → Customer sees new/updated items with correct category counts

## 📝 Sample Menu Items Included

### Burgers (₱199-₱349)

| Name           | Price | Stock |
| -------------- | ----- | ----- |
| Classic Burger | ₱199  | 50    |
| Cheese Burger  | ₱229  | 45    |
| Spicy Wings    | ₱249  | 30    |
| Double Burger  | ₱349  | 25    |
| Bacon Burger   | ₱299  | 40    |

### Sides (₱79-₱129)

| Name         | Price | Stock |
| ------------ | ----- | ----- |
| Crispy Fries | ₱79   | 100   |
| Loaded Fries | ₱129  | 60    |
| Onion Rings  | ₱99   | 50    |
| Cheese Fries | ₱119  | 55    |

### Pizza (₱279-₱379)

| Name              | Price | Stock |
| ----------------- | ----- | ----- |
| Margherita Pizza  | ₱299  | 35    |
| Pepperoni Pizza   | ₱349  | 40    |
| Veggie Pizza      | ₱279  | 30    |
| BBQ Chicken Pizza | ₱379  | 25    |

### Drinks (₱39-₱89)

| Name        | Price | Stock |
| ----------- | ----- | ----- |
| Coca Cola   | ₱39   | 200   |
| Iced Tea    | ₱49   | 150   |
| Lemonade    | ₱59   | 120   |
| Iced Coffee | ₱69   | 100   |
| Mango Shake | ₱89   | 80    |

## 🎨 Features

### Admin Panel Features

- ✅ View all menu items with emoji icons
- ✅ Edit item stock levels
- ✅ Edit prices in real-time
- ✅ Delete items
- ✅ Search items by name
- ✅ Status indicator (active/inactive)
- ✅ Bulk load sample items

### Customer Menu Page Features

- ✅ Search by item name
- ✅ Filter by category (with live counts)
- ✅ Sort by: Popular, Rating, Price (low→high, high→low)
- ✅ Customize items before adding to cart
- ✅ Add to cart with instant feedback
- ✅ View category counts update in real-time
- ✅ Auto-refresh every 2 seconds

## 🔧 Technical Details

### Data Storage

```javascript
// Location
localStorage.setItem('crustburger_menu', JSON.stringify(items))

// Structure
{
  id: number,              // Unique identifier
  name: string,            // Item name
  price: number,           // Price in ₱
  category: string,        // Category name
  stock: number,           // Quantity available
  image: string,           // Emoji (🍔, 🍕, etc)
  status: string           // 'active' or 'inactive'
}
```

### Polling Mechanism

**MenuPage.jsx (Customer)**

```javascript
useEffect(() => {
  const loadMenuItems = () => {
    const saved = JSON.parse(localStorage.getItem("crustburger_menu") || "[]");
    setMenuItems(saved);
  };

  loadMenuItems();
  // Refresh every 2 seconds
  const interval = setInterval(loadMenuItems, 2000);
  return () => clearInterval(interval);
}, []);
```

## 🚀 Examples

### Scenario 1: Admin Loads Sample Menu

1. Admin clicks "Load Examples" button
2. 18 items are added to localStorage
3. Customer page refreshes within 2 seconds
4. All items visible with category filters

### Scenario 2: Admin Manually Adds New Item

1. Admin fills form:
   - Name: "Spicy Garlic Fries"
   - Price: 109
   - Category: "Sides"
   - Stock: 75
2. Admin clicks "Add" button
3. Item saved to localStorage
4. Customer page shows "Spicy Garlic Fries" in Sides category
5. Category count updates from 4 to 5

### Scenario 3: Admin Edits Stock Level

1. Admin finds "Classic Burger" in menu
2. Admin clicks edit (pencil icon)
3. Admin changes stock from 50 to 35
4. Customer sees stock update instantly
5. Item still visible in all appropriate filters

## 🔐 Admin Authentication

- Email: `admin@crustcraft.com`
- Password: `admin123` (or your configured admin credentials)
- Access via: `/admin` route

## 📱 URLs

- **Admin Panel**: http://localhost:5175/admin
- **Customer Menu**: http://localhost:5175/menu
- **Full Website**: http://localhost:5175/

## ⚠️ Important Notes

1. **Data Persistence**: Items are stored in localStorage (client-side)
   - Data persists across browser sessions
   - Clear browser cache to reset

2. **Real-time Sync**: 2-second polling interval
   - Items appear on customer page within 2 seconds
   - Optimize for better UX if needed

3. **MultiUser**: If running multiple browser windows
   - Both see updates instantly
   - Add item in one, see it in another immediately

4. **Performance**: Recommended limit ~50-100 items
   - Large menus may impact performance
   - Consider pagination for scalability

## 🐛 Troubleshooting

### Items Not Appearing?

- Check admin panel: Go to `/admin`, verify items show in grid
- Refresh customer page (F5)
- Open browser DevTools → Console → Check for errors
- Check localStorage: `localStorage.getItem('crustburger_menu')`

### Admin Panel Not Loading?

- Make sure you're logged in with admin account
- Check if you're on correct URL (`/admin`)
- Clear browser cache and reload

### Stock Not Updating?

- Edit item stock and save
- Wait up to 2 seconds for sync
- Refresh customer page if needed

## 📞 Support

For issues, check:

1. Browser console for errors
2. NetworkTab to verify API calls
3. localStorage contents
4. Admin authentication status
