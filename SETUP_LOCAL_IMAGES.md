# CrustCraft - Setup Local Menu Images

This guide explains how to download images from Gemini and add them to your menu.

---

## 📁 Folder Structure

Your images are organized by category in:

```
frontend/public/menu-images/
├── burgers/           (5 burger images)
├── sides/             (4 sides images)
├── pizza/             (4 pizza images)
└── drinks/            (5 drink images)
```

---

## 📥 STEP 1: Download Images from Gemini

### Generate Images

1. Go to [Google Gemini](https://gemini.google.com/)
2. Use the prompts from `GEMINI_IMAGE_PROMPTS.md` file
3. Click "Generate" to create images
4. Right-click each image and select "Save image as..."

### File Naming Convention

**Name your downloaded images like this:**

**BURGERS:**

- `classic-burger.jpg`
- `cheese-burger.jpg`
- `spicy-wings.jpg`
- `double-burger.jpg`
- `bacon-burger.jpg`

**SIDES:**

- `crispy-fries.jpg`
- `loaded-fries.jpg`
- `onion-rings.jpg`
- `cheese-fries.jpg`

**PIZZA:**

- `margherita-pizza.jpg`
- `pepperoni-pizza.jpg`
- `veggie-pizza.jpg`
- `bbq-chicken-pizza.jpg`

**DRINKS:**

- `iced-tea.jpg`
- `coca-cola.jpg`
- `lemonade.jpg`
- `mango-shake.jpg`
- `iced-coffee.jpg`

---

## 📂 STEP 2: Place Images in Folders

### For Windows Users:

1. Open File Explorer
2. Navigate to:

   ```
   C:\Users\[YourUsername]\Desktop\crustcraft\frontend\public\menu-images\
   ```

3. Place images in the appropriate folders:
   - `burgers/` → All 5 burger images
   - `sides/` → All 4 sides images
   - `pizza/` → All 4 pizza images
   - `drinks/` → All 5 drink images

### Example:

```
C:\Users\rober\Desktop\crustcraft\frontend\public\menu-images\burgers\classic-burger.jpg
C:\Users\rober\Desktop\crustcraft\frontend\public\menu-images\burgers\cheese-burger.jpg
```

---

## 🔗 STEP 3: Update Menu Items with Local Images

### Local Image URL Format

Use this format for local images in your admin panel:

```
/menu-images/[category]/[filename].jpg
```

### Examples:

**Burgers:**

- `/menu-images/burgers/classic-burger.jpg`
- `/menu-images/burgers/cheese-burger.jpg`
- `/menu-images/burgers/spicy-wings.jpg`
- `/menu-images/burgers/double-burger.jpg`
- `/menu-images/burgers/bacon-burger.jpg`

**Sides:**

- `/menu-images/sides/crispy-fries.jpg`
- `/menu-images/sides/loaded-fries.jpg`
- `/menu-images/sides/onion-rings.jpg`
- `/menu-images/sides/cheese-fries.jpg`

**Pizza:**

- `/menu-images/pizza/margherita-pizza.jpg`
- `/menu-images/pizza/pepperoni-pizza.jpg`
- `/menu-images/pizza/veggie-pizza.jpg`
- `/menu-images/pizza/bbq-chicken-pizza.jpg`

**Drinks:**

- `/menu-images/drinks/iced-tea.jpg`
- `/menu-images/drinks/coca-cola.jpg`
- `/menu-images/drinks/lemonade.jpg`
- `/menu-images/drinks/mango-shake.jpg`
- `/menu-images/drinks/iced-coffee.jpg`

---

## 👨‍💻 STEP 4: Add Images in Admin Panel

### Method 1: Update Individual Items

1. Open Admin Panel: http://localhost:5178/admin
2. Click the **Edit** button on any menu item
3. Update the **Image URL** field with the local path:
   ```
   /menu-images/burgers/classic-burger.jpg
   ```
4. Click **Update** or **Save**
5. Changes appear instantly on customer menu

### Method 2: Load Examples with Local Images

I'll update the "Load Examples" to use local images automatically!

---

## 💾 Complete Local Image URLs Reference

### 🍔 BURGERS (5 items)

```
Item 1: Classic Burger
imageUrl: /menu-images/burgers/classic-burger.jpg

Item 2: Cheese Burger
imageUrl: /menu-images/burgers/cheese-burger.jpg

Item 3: Spicy Wings
imageUrl: /menu-images/burgers/spicy-wings.jpg

Item 4: Double Burger
imageUrl: /menu-images/burgers/double-burger.jpg

Item 5: Bacon Burger
imageUrl: /menu-images/burgers/bacon-burger.jpg
```

### 🍟 SIDES (4 items)

```
Item 6: Crispy Fries
imageUrl: /menu-images/sides/crispy-fries.jpg

Item 7: Loaded Fries
imageUrl: /menu-images/sides/loaded-fries.jpg

Item 8: Onion Rings
imageUrl: /menu-images/sides/onion-rings.jpg

Item 9: Cheese Fries
imageUrl: /menu-images/sides/cheese-fries.jpg
```

### 🍕 PIZZA (4 items)

```
Item 10: Margherita Pizza
imageUrl: /menu-images/pizza/margherita-pizza.jpg

Item 11: Pepperoni Pizza
imageUrl: /menu-images/pizza/pepperoni-pizza.jpg

Item 12: Veggie Pizza
imageUrl: /menu-images/pizza/veggie-pizza.jpg

Item 13: BBQ Chicken Pizza
imageUrl: /menu-images/pizza/bbq-chicken-pizza.jpg
```

### 🥤 DRINKS (5 items)

```
Item 14: Iced Tea
imageUrl: /menu-images/drinks/iced-tea.jpg

Item 15: Coca Cola
imageUrl: /menu-images/drinks/coca-cola.jpg

Item 16: Lemonade
imageUrl: /menu-images/drinks/lemonade.jpg

Item 17: Mango Shake
imageUrl: /menu-images/drinks/mango-shake.jpg

Item 18: Iced Coffee
imageUrl: /menu-images/drinks/iced-coffee.jpg
```

---

## ✅ Testing Your Images

### Test on Menu Page

1. Go to: http://localhost:5178/menu
2. Scroll through all items
3. Verify images display correctly
4. Check that images are 4K quality and not pixelated

### Test on Admin Panel

1. Go to: http://localhost:5178/admin
2. Scroll to items you updated
3. Verify images show in the grid
4. Check thumbnails display properly

### Test on Order Page

1. Click "Customize" on an item with image
2. Modal should show the image
3. Add to cart should work normally

---

## 🎨 Image Quality Tips

✅ **Best Formats:** JPG, PNG, WebP
✅ **Recommended Size:** 2000x2000px or larger (for 4K quality)
✅ **File Size:** Keep under 2MB per image for faster loading
✅ **Naming:** Use lowercase, hyphens instead of spaces

---

## 🔄 How to Update Images Later

### Replace an Existing Image

1. Download new image from Gemini
2. Name it the same as the old one
3. Replace the file in the folder
4. Refresh your browser (Ctrl+Shift+R for hard refresh)
5. Image updates automatically!

### Add New Menu Items with Images

1. Create new image with appropriate name
2. Place in correct category folder
3. Add item in admin panel
4. Use local image URL: `/menu-images/category/filename.jpg`

---

## 📊 Complete Setup Checklist

- [ ] Created folder structure (`/menu-images/`)
- [ ] Downloaded 18 images from Gemini
- [ ] Named all images with correct naming convention
- [ ] Placed images in correct category folders
- [ ] Updated admin panel with local image URLs
- [ ] Tested images on menu page
- [ ] Tested images on admin panel
- [ ] Tested images on order page
- [ ] Verified image quality (4K, not pixelated)
- [ ] All 18 items displaying with images

---

## 🚀 Summary

**Folder Structure Created:**

```
✅ /menu-images/
   ✅ /burgers/
   ✅ /sides/
   ✅ /pizza/
   ✅ /drinks/
```

**Next Steps:**

1. Download your 18 images from Gemini
2. Name them according to the convention above
3. Place them in the correct folders
4. Update menu items in admin panel
5. Images appear instantly on customer menu!

---

**Questions?**

- Check if images are in the correct folder
- Verify image URL format matches exactly: `/menu-images/category/filename.jpg`
- Make sure dev server is running
- Clear browser cache (Ctrl+Shift+R) if images don't update

Generated: February 24, 2026  
CrustCraft Local Image Setup Guide
