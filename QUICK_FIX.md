# ✅ راهنمای سریع نصب SolScout

## 📋 خلاصه

پروژه دوباره از **sql.js** (pure JavaScript) استفاده می‌کند. تنها نیاز است:

```bash
pnpm install
```

**نیاز نیست:**
- ❌ Visual Studio Build Tools
- ❌ Native compilation
- ❌ ابزار خارجی

---

## 🚀 مراحل نصب (5 دقیقه)

### 1. نصب Dependencies
```bash
pnpm install
```

### 2. بررسی TypeScript (اختیاری)
```bash
cd backend
pnpm typecheck
```

**نتیجه موردانتظار**: هیچ error نیست

### 3. اجرای Backend
```bash
pnpm dev:backend
```

**نتیجه موردانتظار**:
```
Database initialized successfully
🎯 SOLANA SNIPER BOT - STARTED
Mode:    paper
API:     http://localhost:3001
Scanner: Every 3s
```

### 4. اجرای Frontend (ترمینال جدید)
```bash
cd frontend
pnpm dev:frontend
```

**نتیجه موردانتظار**: Dashboard در `http://localhost:3000`

---

## ✅ تست صحیح عملکرد

```bash
# بررسی health endpoint
curl http://localhost:3001/api/health

# خروجی موردانتظار:
# {"status":"ok","mode":"paper","timestamp":"..."}
```

---

## 🔧 حل مشکلات رایج

### مشکل: "Cannot find module 'sql.js'"
```bash
# حل: دوباره نصب
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### مشکل: "Database initialization failed"
```bash
# حل: مطمئن شوید که پروژه در مسیری نوشتنی است
# و پوشه‌ی data خودکار ایجاد می‌شود
```

### مشکل: TypeScript errors
```bash
# حل: نصب types برای sql.js
pnpm add -D @types/sql.js

# سپس:
cd backend
pnpm typecheck
```

---

## 📦 فایل‌های اساسی

```
✅ backend/package.json (sql.js اضافه شده)
✅ backend/src/database/trades.ts (async API)
✅ backend/src/index.ts (async initialization)
✅ INSTALL_FIX.md (بروزرسانی شده)
✅ CHANGES.md (توضیحات تفصیلی)
```

---

## 💡 نکات مهم

- **sql.js**: Pure JavaScript، بدون native compilation
- **Database**: خودکار به `/data/trades.db` save می‌شود
- **Paper trading**: شبیه‌سازی کامل بدون Solana wallet
- **Cross-platform**: Windows/Mac/Linux

---

## 🎯 بعد از Setup

1. ✅ Dashboard باز شود
2. ✅ Scanner نتایج نشان دهد
3. ✅ Manual trade کار کند
4. ✅ Trade history بروزرسانی شود
5. ✅ P&L chart نمایش داده شود

**اگر همه‌ی موارد فوق کار کردند، setup موفق بود! ✨**

---

## 📞 اطلاعات بیشتر

- `INSTALL_FIX.md`: راهنمای کامل نصب
- `CHANGES.md`: تغییرات تفصیلی
- `FINAL_SUMMARY.md`: خلاصه‌ی کل پروژه
