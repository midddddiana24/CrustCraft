# CrustCraft Testing Guide - Order & Account System

## Quick Test: Complete Order Flow

### Step 1: Add Items to Cart

1. Go to http://localhost:5175 (or whatever port Vite shows)
2. Click **Menu** in navbar
3. Find any item (e.g., "Supreme Deluxe Pizza")
4. Click the item to open modal
5. Click **"Add & Checkout"** button (orange button at bottom)
6. ✅ Should see success animation and redirect to Order page with cart populated

### Step 2: Fill Customer Details

1. On Order page, you'll see **Step 1: Your Order**
2. See your items listed
3. Click **"Continue"** button
4. Fill in **Step 2: Customer Details**
   - Name: Your Name
   - Email: test@example.com
   - Phone: 09123456789
5. Click **"Continue"**

### Step 3: Delivery Details

1. On **Step 3: Delivery Details**
2. Choose either:
   - **Delivery** (fill address & city)
   - **Pickup** (no address needed)
3. Example for Delivery:
   - Address: 123 Makati Avenue
   - City: Makati City
4. Click **"Continue"**

### Step 4: Review & Place

1. On **Step 4: Review**
2. Review your order summary on the right
3. (Optional) Apply promo code: `CRUSTBURGER10`
4. Click **"Place Order · ₱[Amount]"** (orange button)
5. ✅ Should see "Order Confirmed!" screen with confetti

### Step 5: Verify in Admin Dashboard

#### Option A: Login as Admin (Immediate Check)

1. Click **Login** in navbar
2. Email: `admin@crustburger.com`
3. Password: `admin123`
4. ✅ Should redirect to Admin Dashboard
5. Click **"Orders"** tab
6. ✅ Your order should appear in the table with "pending" status

#### Option B: Check Browser Console (For Debugging)

1. Open Developer Tools (F12)
2. Go to Console tab
3. You should see logs like:
   ```
   ✅ Order saved! Total orders in localStorage: 1
   📊 All orders: [{ id: timestamp, orderId: "ORD-12345", ... }]
   ```

#### Option C: Check localStorage Directly

1. Open Developer Tools (F12)
2. Go to Application tab
3. Expand left sidebar → Storage → Local Storage
4. Click your domain (localhost:5175)
5. Look for `crustburger_orders` key
6. ✅ Should see your order as a JSON array

---

## Test: Create Account & See in Customers List

### Step 1: Sign Up

1. Click **Sign Up** in navbar
2. Fill in:
   - Name: Test Customer
   - Email: customer@test.com
   - Phone: 09999999999
   - Address: Test Address
   - Password: testpass123
   - Confirm: testpass123
3. Click **"Create Account"**
4. ✅ Should redirect to homepage

### Step 2: Verify in Admin Dashboard

1. Login as admin (see above)
2. Click **"Customers"** tab
3. ✅ Your new account should appear in the customer list

---

## Troubleshooting

### Order Not Appearing in Admin Dashboard?

**Check 1: Is the order saved to localStorage?**

```javascript
// In browser console:
JSON.parse(localStorage.getItem("crustburger_orders"));
// Should show an array with your order
```

**Check 2: Is admin dashboard reading from localStorage?**

```javascript
// In browser console:
localStorage.getItem("crustburger_orders");
// Should return JSON string, not null
```

**Check 3: Force refresh admin dashboard**

- Close browser tab
- Go back to localhost:5175/admin
- Login again as admin@crustburger.com / admin123

**Check 4: Verify order object has correct fields**
Order MUST have these exact fields:

- `id` - timestamp
- `orderId` - "ORD-XXXXX"
- `customerName` - string
- `email` - string
- `total` - number
- `status` - "pending", "confirmed", etc.
- `items` - number of items
- `createdAt` - "YYYY-MM-DD" format
- `address` - string
- `city` - string

### Account Not Appearing in Customers?

**Check 1: Is account saved?**

```javascript
JSON.parse(localStorage.getItem("crustburger_users"));
// Should show array with your signup
```

**Check 2: Admin dashboard may need refresh**

- Customers tab auto-refreshes every 2 seconds
- If you don't see it within 3 seconds, refresh page

**Check 3: Clear browser data if corrupted**

- Settings → Privacy → Clear browsing data → Local Storage
- Then start fresh

---

## Feature Tests

### Test Promo Codes

Use these promo codes in Order page Step 4:

- `CRUSTBURGER10` - 10% discount
- `NEWUSER20` - 20% discount
- `FREESHIP` - Free delivery

### Test Order Status Updates

1. Login as admin
2. Go to Orders tab
3. Find your order
4. Click dropdown on "pending" status
5. Change to "preparing" or "completed"
6. ✅ Should update immediately

### Test Order Deletion

1. Login as admin
2. Go to Orders tab
3. Click red trash icon on any order
4. ✅ Should delete and remove from list

---

## API Endpoints (Optional Backend)

If backend is running on http://localhost:5000:

- POST `/api/auth/login` - Login user
- POST `/api/auth/signup` - Register user
- GET `/api/health` - Check backend status

If backend is NOT running, system uses localStorage fallback (which is current setup ✅)

---

## Console Debugging

Check these console logs to verify flow:

**After placing order:**

```
📦 Creating order: { id: ..., orderId: "ORD-...", ... }
✅ Order saved! Total orders in localStorage: 1
📊 All orders: [...]
```

**After admin dashboard loads:**

```
Orders loaded: X items
Customers loaded: Y items
```

---

## Summary

✅ **Everything should work** with these fixes:

1. Orders auto-save to localStorage on placement
2. Admin dashboard reads from localStorage every 2 seconds
3. Accounts created via signup appear in Customers tab
4. Admin login works with demo credentials

If any issue persists, check the browser console for error messages!
