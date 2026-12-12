# راهنمای نصب SolScout

## مشکل

سیستم‌های مختلف ممکن است مشکلاتی در نصب dependencies داشته باشند.

## حل

### ✅ راه حل اصلی (توصیه شده)

پروژه **sql.js** را برای database استفاده می‌کند که یک کتابخانه **pure JavaScript** است:
- ❌ هیچ native compilation نیست
- ❌ هیچ نیاز به Visual Studio Build Tools نیست
- ✅ فقط `pnpm install` کافی است

```bash
# 1. نصب dependencies
pnpm install

# 2. بررسی TypeScript
cd backend
pnpm typecheck

# 3. اجرای سرور
pnpm dev:backend
```

### حل مشکلات رایج

#### خطای "Module not found: sql.js"
```bash
# حذف node_modules و دوباره نصب
rm -rf node_modules
pnpm install
```

#### خطای "Cannot find module in tsconfig"
```bash
# اطمینان از نصب صحیح
pnpm install --force
```

#### خطای path نامعتبر برای database
- database directory خودکار ایجاد می‌شود
- مطمئن شوید که پروژه در مسیری با دسترسی write است

---

## نیازمندی‌ها

| پروژه | نسخه | توضیح |
|------|------|-------|
| Node.js | >= 16 | Runtime |
| pnpm | >= 8 | Package manager |
| sql.js | >= 1.10.3 | Database (pure JS) |
| TypeScript | 5.x | Type checking |

**هیچ نرم‌افزار اضافی نلازم است.**

---

## مراحل راه‌اندازی

### 1. داشتن Node.js
```bash
node --version  # >= 16
```

### 2. نصب pnpm (اختیاری، اگر npm استفاده می‌کنید)
```bash
npm install -g pnpm
```

### 3. Clone و ورود به پروژه
```bash
cd solscout
```

### 4. نصب dependencies
```bash
pnpm install
```

### 5. تنظیم متغیرهای محیطی
```bash
cp .env.example .env
# ویرایش .env اگر لازم است
```

### 6. اجرای سرور backend
```bash
cd backend
pnpm dev:backend
```

سرور در `http://localhost:3001` راه‌اندازی می‌شود.

### 7. اجرای frontend (در ترمینال دوم)
```bash
cd frontend
pnpm dev:frontend
```

Dashboard در `http://localhost:3000` باز می‌شود.

---

## اطمینان‌حاصل‌کردن

```bash
# Health check
curl http://localhost:3001/api/health

# Configuration
curl http://localhost:3001/api/config
```

پاسخ موفق:
```json
{
  "status": "ok",
  "mode": "paper",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## توجهات

- **sql.js**: تمام داده‌ها در memory ذخیره می‌شوند و به disk نوشته می‌شوند
- **Database path**: `/data/trades.db` (در root پروژه)
- **Paper trading**: شبیه‌سازی واقعی بدون نیاز به wallet واقعی

---

## پشتیبانی

اگر مشکل دارید:
1. `pnpm install --force` را تلاش کنید
2. `node_modules` را حذف و دوباره نصب کنید
3. مطمئن شوید Node.js >= 16 دارید
