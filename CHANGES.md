# تغییرات انجام شده - بازگشت به sql.js

## خلاصه

پروژه دوباره از **sql.js** برای database استفاده می‌کند. این تصمیم برای حذف نیاز به نصب ابزار خارجی گرفته شد.

---

## تغییرات فایل‌ها

### 1️⃣ `backend/package.json`
```diff
- "better-sqlite3": "^9.2.2",
- "@types/better-sqlite3": "^7.6.8",
+ "sql.js": "^1.10.3",
```

**دلیل**: sql.js یک کتابخانه pure JavaScript است و نیاز به native compilation ندارد.

---

### 2️⃣ `backend/src/database/trades.ts`
**بازنویسی کامل**

```typescript
// قبل: synchronous better-sqlite3 API
import Database from 'better-sqlite3';
constructor() { this.db = new Database(path); }

// الآن: async sql.js API
import initSqlJs from 'sql.js';
async initialize() { 
  const SQL = await initSqlJs();
  this.db = new SQL.Database(buffer);
}
```

**تغییرات اساسی**:
- ❌ حذف: synchronous constructor
- ✅ اضافه: `async initialize()` method
- ✅ اضافه: تمام queries با `this.db.run()` و `this.db.exec()`
- ✅ اضافه: `save()` method برای نوشتن به disk

---

### 3️⃣ `backend/src/index.ts`
```typescript
// Import database
import { getDatabase } from './database/trades';

// Initialize database (async)
(async () => {
  try {
    await getDatabase();
    logger.info('Database initialized successfully');
    
    server.listen(port, host, () => {
      // Start server
    });
  } catch (error) {
    logger.error(`Failed to initialize database: ${error}`);
    process.exit(1);
  }
})();
```

**دلیل**: sql.js نیاز به async initialization دارد.

---

### 4️⃣ `INSTALL_FIX.md`
- ❌ حذف: بخش‌های better-sqlite3 و Visual Studio Build Tools
- ✅ اضافه: توضیح simple برای sql.js
- ✅ اضافه: "فقط `pnpm install` کافی است"

---

## مقایسه sql.js vs better-sqlite3

| ویژگی | sql.js | better-sqlite3 |
|------|--------|----------------|
| **نوع** | Pure JavaScript | Native C++ |
| **نصب سریع** | ✅ | ❌ Build Tools لازم |
| **Performance** | معمول | سریع‌تر |
| **Concurrency** | محدود | خوب |
| **Memory** | در RAM | Disk-based |
| **Platform** | Windows/Mac/Linux | Windows/Mac/Linux |

---

## نتیجه

✅ **پروژه دیگر نیاز به نصب ابزار اضافی ندارد**
- فقط `pnpm install` کافی است
- هیچ Visual Studio Build Tools نیست
- هیچ native compilation نیست
- Cross-platform compatibility بهتر

---

## فایل‌های تغییر یافته

```
✅ backend/package.json
✅ backend/src/database/trades.ts
✅ backend/src/index.ts
✅ INSTALL_FIX.md
✅ CHANGES.md (این فایل)
```

---

## تست

```bash
# 1. نصب
pnpm install

# 2. بررسی compilation
cd backend
pnpm typecheck

# 3. اجرای سرور
pnpm dev:backend

# 4. Health check
curl http://localhost:3001/api/health
```

---

## نکات

- **Database persistence**: تمام queries خودکار به disk save می‌شوند
- **Async/await**: DatabaseClass دارای `initialize()` async method است
- **Backward compatibility**: API و function signatures تغییر نکردند
- **Paper trading**: هیچ تغییری در business logic نیست
