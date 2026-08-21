# 📁 Local Image Folder Structure - Quick Visual Guide

## Your New Image Folder Structure

```
crustcraft/
└── frontend/
    └── public/
        └── menu-images/                          ← All images stored here
            ├── burgers/                          ← 5 burger images
            │   ├── classic-burger.jpg
            │   ├── cheese-burger.jpg
            │   ├── spicy-wings.jpg
            │   ├── double-burger.jpg
            │   └── bacon-burger.jpg
            │
            ├── sides/                            ← 4 sides images
            │   ├── crispy-fries.jpg
            │   ├── loaded-fries.jpg
            │   ├── onion-rings.jpg
            │   └── cheese-fries.jpg
            │
            ├── pizza/                            ← 4 pizza images
            │   ├── margherita-pizza.jpg
            │   ├── pepperoni-pizza.jpg
            │   ├── veggie-pizza.jpg
            │   └── bbq-chicken-pizza.jpg
            │
            └── drinks/                           ← 5 drink images
                ├── iced-tea.jpg
                ├── coca-cola.jpg
                ├── lemonade.jpg
                ├── mango-shake.jpg
                └── iced-coffee.jpg
```

---

## 📥 Step-by-Step Setup

### 1. Download from Gemini

- Use **GEMINI_IMAGE_PROMPTS.md** for prompts
- Generate images one by one
- Save with exact names listed above

### 2. Place in Folders

Windows Path:

```
C:\Users\[YourUsername]\Desktop\crustcraft\frontend\public\menu-images\
```

### 3. Name Convention

```
✅ CORRECT:
  classic-burger.jpg
  crispy-fries.jpg
  margherita-pizza.jpg
  iced-coffee.jpg

❌ WRONG:
  Classic Burger.jpg (spaces)
  ClassicBurger.jpg (uppercase)
  classic_burger.jpg (underscore instead of hyphen)
```

---

## 🔗 Auto Image URLs (After Placement)

When you click **"Load Examples"** in the admin panel, the system automatically uses:

```
/menu-images/burgers/classic-burger.jpg
/menu-images/burgers/cheese-burger.jpg
/menu-images/burgers/spicy-wings.jpg
/menu-images/burgers/double-burger.jpg
/menu-images/burgers/bacon-burger.jpg

/menu-images/sides/crispy-fries.jpg
/menu-images/sides/loaded-fries.jpg
/menu-images/sides/onion-rings.jpg
/menu-images/sides/cheese-fries.jpg

/menu-images/pizza/margherita-pizza.jpg
/menu-images/pizza/pepperoni-pizza.jpg
/menu-images/pizza/veggie-pizza.jpg
/menu-images/pizza/bbq-chicken-pizza.jpg

/menu-images/drinks/iced-tea.jpg
/menu-images/drinks/coca-cola.jpg
/menu-images/drinks/lemonade.jpg
/menu-images/drinks/mango-shake.jpg
/menu-images/drinks/iced-coffee.jpg
```

---

## 🎬 Quick Start

### 1️⃣ Generate Images from Gemini

Open: https://gemini.google.com/
Use file: GEMINI_IMAGE_PROMPTS.md

### 2️⃣ Download & Name Images

Follow naming convention exactly

### 3️⃣ Move to Folders

Drag images to correct `/menu-images/category/` folder

### 4️⃣ Open Admin Panel

Go to: http://localhost:5178/admin

### 5️⃣ Click "Load Examples"

Images load automatically with your downloaded images!

### 6️⃣ See on Menu

Go to: http://localhost:5178/menu
All items now show your 4K Gemini images!

---

## 📊 Checklist

### 🍔 BURGERS (5 files)

- [ ] classic-burger.jpg
- [ ] cheese-burger.jpg
- [ ] spicy-wings.jpg
- [ ] double-burger.jpg
- [ ] bacon-burger.jpg

### 🍟 SIDES (4 files)

- [ ] crispy-fries.jpg
- [ ] loaded-fries.jpg
- [ ] onion-rings.jpg
- [ ] cheese-fries.jpg

### 🍕 PIZZA (4 files)

- [ ] margherita-pizza.jpg
- [ ] pepperoni-pizza.jpg
- [ ] veggie-pizza.jpg
- [ ] bbq-chicken-pizza.jpg

### 🥤 DRINKS (5 files)

- [ ] iced-tea.jpg
- [ ] coca-cola.jpg
- [ ] lemonade.jpg
- [ ] mango-shake.jpg
- [ ] iced-coffee.jpg

**TOTAL: 18 images**

---

## 🐛 Troubleshooting

### Images Not Showing?

1. Check file names match EXACTLY
2. Check images in correct folder
3. Hard refresh browser: Ctrl+Shift+R
4. Check browser console for errors

### File Name Issues?

```
✅ Use: lowercase-hyphen-format.jpg
❌ Don't use: UPPERCASE, spaces, underscores
❌ Don't use: .JPG (use .jpg lowercase)
```

### Folder Not Found?

Create manually:

1. Open File Explorer
2. Navigate to: `frontend/public/`
3. Create folder: `menu-images`
4. Inside, create 4 subfolders:
   - burgers
   - sides
   - pizza
   - drinks

---

## 💡 Pro Tips

✅ **Batch Download:** Download all 18 images at once from Gemini
✅ **Name Before Moving:** Name files before placing in folders
✅ **Use File Manager:** Drag & drop is faster than copying
✅ **Verify Quality:** Check images are 4K, not pixelated
✅ **Keep Originals:** Save originals to backup location first

---

## 🚀 Full Workflow Example

1. Open GEMINI_IMAGE_PROMPTS.md
2. Copy first burger prompt
3. Go to Gemini → Generate image
4. Save as: `classic-burger.jpg` to Desktop
5. Move to: `frontend/public/menu-images/burgers/`
6. Repeat for all 18 items
7. Open Admin Panel
8. Click "Load Examples"
9. View Menu - all images appear! ✨

---

Generated: February 24, 2026  
CrustCraft Menu - Local Image Folder Guide
