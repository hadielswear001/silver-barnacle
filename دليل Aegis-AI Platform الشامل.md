# دليل Aegis-AI Platform الشامل

## 📋 جدول المحتويات
1. [الرفع على السيرفر](#الرفع-على-السيرفر)
2. [التشغيل والاستعمال](#التشغيل-والاستعمال)
3. [كيفية إضافة ميزات جديدة](#كيفية-إضافة-ميزات-جديدة)
4. [هيكل المشروع](#هيكل-المشروع)
5. [مصادر الأدوات والـ APIs](#مصادر-الأدوات-والـ-apis)
6. [استكشاف الأخطاء](#استكشاف-الأخطاء)

---

## 🚀 الرفع على السيرفر

### الخيار 1: Manus Platform (الأسهل - موصى به)

المنصة **بالفعل مرفوعة** على Manus:
- **الرابط**: https://aegisai-2clymbiw.manus.space
- **الحالة**: جاهزة للاستخدام الفوري
- **التحديثات**: تلقائية عند كل checkpoint

**خطوات النشر:**
```bash
# 1. قم بالتغييرات المطلوبة محلياً
# 2. اختبر الكود:
cd /home/ubuntu/aegis-ai-platform
pnpm test

# 3. احفظ نقطة تفتيش:
# اضغط على "Save Checkpoint" في واجهة Manus

# 4. انشر:
# اضغط على "Publish" في واجهة Manus
```

### الخيار 2: Railway / Render / Vercel

**ملاحظة**: قد تواجه مشاكل توافق. Manus أسهل وأسرع.

```bash
# 1. صدّر الكود:
git clone <repo-url>
cd aegis-ai-platform

# 2. ثبّت المتطلبات:
pnpm install

# 3. بناء الإنتاج:
pnpm build

# 4. ابدأ الخادم:
pnpm start
```

### الخيار 3: Docker (للبيئات المخصصة)

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

```bash
# بناء وتشغيل:
docker build -t aegis-ai .
docker run -p 3000:3000 \
  -e DATABASE_URL="mysql://..." \
  -e JWT_SECRET="..." \
  aegis-ai
```

---

## 🎮 التشغيل والاستعمال

### التشغيل المحلي (للتطوير)

```bash
# 1. انتقل للمجلد:
cd /home/ubuntu/aegis-ai-platform

# 2. ثبّت المتطلبات (إذا لم تكن مثبتة):
pnpm install

# 3. شغّل الخادم:
pnpm dev

# 4. افتح في المتصفح:
# http://localhost:3000
```

### الميزات الرئيسية

#### 📊 لوحة التحكم (Dashboard)
- عرض نقاط المخاطر الكلية (0-100)
- آخر الفحوصات والتنبيهات
- رسوم بيانية للثغرات والاتجاهات

#### 🎯 الفحص الهجومي (Offensive Scans)
```
1. اضغط "Offensive Scans" من القائمة الجانبية
2. اختر أداة الفحص:
   - Nmap: فحص المنافذ والخدمات
   - Nuclei: فحص الثغرات المعروفة
   - SQLMap: فحص حقن SQL
   - Smart Scan: AI يختار الأداة الأنسب
3. أدخل الهدف (IP أو domain)
4. اضغط "Start Scan"
5. شاهد النتائج والتحليل
```

#### 🔍 OSINT (استخبارات مفتوحة المصدر)
```
1. اضغط "OSINT" من القائمة
2. اختر مصدر البحث:
   - Shodan: أجهزة مكشوفة
   - Have I Been Pwned: تسريبات بريد إلكتروني
   - VirusTotal: تحليل ملفات/روابط
   - DeHashed: قواعد بيانات مسربة
   - Censys: شهادات SSL
   - CVE/NVD: قاعدة بيانات الثغرات
3. أدخل الاستعلام
4. شاهد النتائج
```

#### 🤖 مساعد AI (AI Assistant)
```
1. اضغط "AI Assistant"
2. اكتب سؤالك:
   - "ما هي أفضل طريقة لاختبار XSS؟"
   - "شرح CVE-2021-44228"
   - "ما الخطوة التالية بعد هذا الفحص؟"
3. اقرأ الإجابة المفصلة
```

#### 🛡️ الدفاع والتنبيهات (Defense & Alerts)
```
1. اضغط "Defense & Alerts"
2. شاهد التنبيهات الفعلية
3. اعرض الأنماط المكتشفة
4. اقرأ التوصيات
```

#### 🔗 ربط البيانات (Link Analysis)
```
1. اضغط "Link Analysis"
2. أضف كيانات (IPs, Emails, Usernames, Domains)
3. اضغط "AI Auto-Correlate" للربط التلقائي
4. شاهد الاتصالات المكتشفة
```

#### 🌍 استخبارات Geo-IP (Geo-IP Intel)
```
1. اضغط "Geo-IP Intel"
2. أدخل IP واحد أو عدة IPs
3. شاهد الموقع والمخاطر (VPN/Tor/Proxy)
4. اعرض السجل الكامل
```

#### 🔄 أتمتة سير العمل (Orchestrator)
```
1. اضغط "Orchestrator"
2. أنشئ workflow جديد:
   - اختر خطوات (Nmap → Nuclei → AI Analysis)
   - أضف أهداف
3. اضغط "Execute"
4. شاهد النتائج خطوة بخطوة
```

#### 🗺️ مسارات الهجوم (Attack Paths)
```
1. اضغط "Attack Paths"
2. أدخل الهدف
3. اضغط "Generate"
4. شاهد سلاسل الاستغلال المحتملة
```

#### 📄 التقارير (Reports)
```
1. اضغط "Reports"
2. حمّل التقرير (PDF أو JSON)
3. شارك مع الفريق
```

---

## 🛠️ كيفية إضافة ميزات جديدة

### الخطوة 1: إضافة جدول قاعدة بيانات

**ملف**: `/home/ubuntu/aegis-ai-platform/drizzle/schema.ts`

```typescript
import { mysqlTable, int, text, varchar, timestamp } from "drizzle-orm/mysql-core";

// أضف جدول جديد:
export const myNewTable = mysqlTable("my_new_table", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 256 }).notNull(),
  data: text("data"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MyNewTable = typeof myNewTable.$inferSelect;
export type InsertMyNewTable = typeof myNewTable.$inferInsert;
```

**ثم شغّل:**
```bash
cd /home/ubuntu/aegis-ai-platform
pnpm drizzle-kit generate
# سيُنشئ ملف SQL في drizzle/
```

### الخطوة 2: إضافة DB Helpers

**ملف**: `/home/ubuntu/aegis-ai-platform/server/db.ts`

```typescript
// أضف في نهاية الملف:

export async function createMyRecord(data: InsertMyNewTable) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(myNewTable).values(data);
  return result[0];
}

export async function getMyRecordsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(myNewTable)
    .where(eq(myNewTable.userId, userId));
}

export async function deleteMyRecord(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(myNewTable).where(eq(myNewTable.id, id));
}
```

### الخطوة 3: إضافة tRPC Router

**ملف**: `/home/ubuntu/aegis-ai-platform/server/routers.ts`

```typescript
// أضف في appRouter:

myModule: router({
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(256),
      data: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const id = await createMyRecord({
        userId: ctx.user.id,
        name: input.name,
        data: input.data,
      });
      return { id };
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return getMyRecordsByUser(ctx.user.id);
  }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteMyRecord(input.id);
      return { success: true };
    }),
}),
```

### الخطوة 4: إنشاء صفحة React

**ملف**: `/home/ubuntu/aegis-ai-platform/client/src/pages/MyModule.tsx`

```typescript
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function MyModule() {
  const [name, setName] = useState("");

  const records = trpc.myModule.list.useQuery();
  const create = trpc.myModule.create.useMutation({
    onSuccess: () => {
      records.refetch();
      toast.success("Created!");
      setName("");
    },
  });
  const delete_ = trpc.myModule.delete.useMutation({
    onSuccess: () => {
      records.refetch();
      toast.success("Deleted!");
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-mono font-bold">My Module</h1>

        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="text-sm font-mono">Create New</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="font-mono"
            />
            <Button
              onClick={() => create.mutate({ name })}
              disabled={!name || create.isPending}
            >
              <Plus className="w-4 h-4 mr-1" /> Create
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-2">
          {records.data?.map((record) => (
            <Card key={record.id} className="cyber-card">
              <CardContent className="p-4 flex justify-between items-center">
                <span className="font-mono">{record.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => delete_.mutate({ id: record.id })}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
```

### الخطوة 5: إضافة الطريق

**ملف**: `/home/ubuntu/aegis-ai-platform/client/src/App.tsx`

```typescript
import MyModule from "./pages/MyModule";

// في Router component:
<Route path="/my-module" component={MyModule} />
```

### الخطوة 6: إضافة في القائمة الجانبية

**ملف**: `/home/ubuntu/aegis-ai-platform/client/src/components/DashboardLayout.tsx`

```typescript
import { MyIcon } from "lucide-react";

const menuItems = [
  // ... الموجودة
  { icon: MyIcon, label: "My Module", path: "/my-module", group: "custom" },
];
```

### الخطوة 7: الاختبار

**ملف**: `/home/ubuntu/aegis-ai-platform/server/mymodule.test.ts`

```typescript
import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("myModule", () => {
  it("creates a record", async () => {
    const ctx = { user: { id: 1, role: "user" } };
    const caller = appRouter.createCaller(ctx as any);
    
    const result = await caller.myModule.create({ name: "Test" });
    expect(result).toHaveProperty("id");
  });
});
```

```bash
pnpm test
```

---

## 📁 هيكل المشروع

```
aegis-ai-platform/
├── client/                    # الواجهة الأمامية (React)
│   ├── src/
│   │   ├── pages/            # صفحات المنصة
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Scans.tsx
│   │   │   ├── Osint.tsx
│   │   │   ├── AiAssistant.tsx
│   │   │   ├── LinkAnalysis.tsx
│   │   │   ├── Orchestrator.tsx
│   │   │   ├── GeoIp.tsx
│   │   │   └── AttackPaths.tsx
│   │   ├── components/       # مكونات React
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── AIChatBox.tsx
│   │   │   └── ui/           # مكونات shadcn/ui
│   │   ├── lib/
│   │   │   └── trpc.ts       # تكوين tRPC
│   │   ├── App.tsx           # التوجيه الرئيسي
│   │   └── index.css         # الأنماط العامة
│   └── index.html
│
├── server/                    # الخادم الخلفي (Express + tRPC)
│   ├── routers.ts            # جميع الـ tRPC routers
│   ├── db.ts                 # DB helpers
│   ├── scanSimulator.ts      # محاكاة الفحوصات
│   ├── _core/
│   │   ├── index.ts          # نقطة دخول الخادم
│   │   ├── context.ts        # سياق tRPC
│   │   ├── trpc.ts           # تكوين tRPC
│   │   ├── llm.ts            # تكامل AI
│   │   └── auth.ts           # المصادقة
│   └── *.test.ts             # الاختبارات
│
├── drizzle/                   # قاعدة البيانات
│   ├── schema.ts             # تعريف الجداول
│   └── migrations/           # ملفات SQL
│
├── storage/                   # S3 helpers
│   └── index.ts
│
├── shared/                    # كود مشترك
│   └── const.ts
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── drizzle.config.ts
```

---

## 🔌 مصادر الأدوات والـ APIs

### 1. Shodan (فحص الأجهزة المكشوفة)

**الموقع**: https://www.shodan.io

**الحصول على API Key**:
1. سجّل حساب: https://account.shodan.io/register
2. اذهب إلى: https://account.shodan.io
3. انسخ API Key

**الاستخدام في الكود**:
```typescript
// server/routers.ts - في OSINT simulation
const shodan = {
  data: {
    ip: query,
    ports: [80, 443, 22, 8080],
    vulns: ["CVE-2021-44228"],
    services: [
      { port: 80, product: "Apache httpd", version: "2.4.50" },
    ],
  },
};

// للاستخدام الحقيقي:
const response = await fetch(`https://api.shodan.io/shodan/host/${ip}?key=${SHODAN_API_KEY}`);
const data = await response.json();
```

**إضافة API Key**:
```bash
# في Manus Management UI → Settings → Secrets
# أضف:
SHODAN_API_KEY = "your_key_here"
```

### 2. Have I Been Pwned (فحص التسريبات)

**الموقع**: https://haveibeenpwned.com

**الحصول على API Key**:
1. اشترك في الخطة المدفوعة: https://haveibeenpwned.com/API/v3
2. احصل على API Key

**الاستخدام**:
```typescript
const response = await fetch(
  `https://haveibeenpwned.com/api/v3/breachedaccount/${email}`,
  { headers: { "User-Agent": "Aegis-AI", "X-ApiKey": HIBP_API_KEY } }
);
```

### 3. VirusTotal (تحليل الملفات والروابط)

**الموقع**: https://www.virustotal.com

**الحصول على API Key**:
1. سجّل: https://www.virustotal.com/gui/home/upload
2. اذهب إلى: https://www.virustotal.com/gui/settings/api
3. انسخ API Key

**الاستخدام**:
```typescript
const response = await fetch(`https://www.virustotal.com/api/v3/urls/${urlId}`, {
  headers: { "x-apikey": VIRUSTOTAL_API_KEY }
});
```

### 4. DeHashed (قواعد البيانات المسربة)

**الموقع**: https://www.dehashed.com

**الحصول على API**:
1. سجّل: https://www.dehashed.com/register
2. اذهب إلى: https://www.dehashed.com/api
3. احصل على API Key

### 5. Censys (شهادات SSL والأجهزة)

**الموقع**: https://censys.io

**الحصول على API**:
1. سجّل: https://censys.io/register
2. اذهب إلى: https://censys.io/account/api
3. احصل على API ID و Secret

### 6. Intelligence X (OSINT)

**الموقع**: https://intelx.io

**الحصول على API**:
1. سجّل: https://intelx.io/account/register
2. اطلب API Access

### 7. CVE/NVD (قاعدة بيانات الثغرات)

**الموقع**: https://nvd.nist.gov/developers/vulnerabilities

**مجاني تماماً - بدون API Key مطلوب**

```typescript
const response = await fetch(
  `https://services.nvd.nist.gov/rest/json/cves/1.0?keyword=${cveId}`
);
```

### 8. Nmap (فحص المنافذ)

**التثبيت**:
```bash
sudo apt-get install nmap
```

**الاستخدام في الكود**:
```typescript
import { exec } from "child_process";

function scanWithNmap(target: string) {
  return new Promise((resolve) => {
    exec(`nmap -sV -p- ${target}`, (error, stdout) => {
      // معالجة النتائج
      resolve(parseNmapOutput(stdout));
    });
  });
}
```

### 9. Nuclei (فحص الثغرات)

**التثبيت**:
```bash
go install -v github.com/projectdiscovery/nuclei/v2/cmd/nuclei@latest
```

**الاستخدام**:
```typescript
exec(`nuclei -u ${target} -t /path/to/templates`, (error, stdout) => {
  // معالجة النتائج
});
```

### 10. SQLMap (فحص حقن SQL)

**التثبيت**:
```bash
pip install sqlmap
```

**الاستخدام**:
```typescript
exec(`sqlmap -u "${url}" --dbs`, (error, stdout) => {
  // معالجة النتائج
});
```

---

## 🔐 إضافة API Keys بأمان

### الطريقة 1: عبر Manus Management UI

```
1. افتح Management UI
2. اذهب إلى Settings → Secrets
3. أضف المفاتيح:
   - SHODAN_API_KEY
   - VIRUSTOTAL_API_KEY
   - HIBP_API_KEY
   - إلخ
4. احفظ
```

### الطريقة 2: عبر .env (محلياً فقط)

**ملف**: `/home/ubuntu/aegis-ai-platform/.env.local`

```
SHODAN_API_KEY=your_key
VIRUSTOTAL_API_KEY=your_key
HIBP_API_KEY=your_key
```

**استخدم في الكود**:
```typescript
const shodanKey = process.env.SHODAN_API_KEY;
```

---

## 🧪 الاختبار

### تشغيل جميع الاختبارات:
```bash
pnpm test
```

### اختبار ملف واحد:
```bash
pnpm test server/mymodule.test.ts
```

### مراقبة الاختبارات (تحديث تلقائي):
```bash
pnpm test --watch
```

---

## 🐛 استكشاف الأخطاء

### الخادم لا يبدأ

```bash
# 1. تحقق من المتطلبات:
pnpm install

# 2. تحقق من قاعدة البيانات:
# تأكد أن DATABASE_URL صحيح

# 3. شاهد السجلات:
pnpm dev 2>&1 | grep -i error
```

### أخطاء TypeScript

```bash
# تحقق من الأخطاء:
npx tsc --noEmit

# أصلح الأخطاء في الملف المشار إليه
```

### قاعدة البيانات لا تتصل

```bash
# تحقق من متغير البيئة:
echo $DATABASE_URL

# تأكد من صيغة الاتصال:
# mysql://user:password@host:port/database
```

### الصفحة بيضاء

```bash
# 1. افتح أدوات المطور (F12)
# 2. اذهب إلى Console
# 3. ابحث عن الأخطاء
# 4. تحقق من Network tab للطلبات الفاشلة
```

---

## 📝 أمثلة إضافية

### مثال: إضافة فحص جديد

```typescript
// 1. في server/routers.ts:
customScan: protectedProcedure
  .input(z.object({ target: z.string() }))
  .mutation(async ({ ctx, input }) => {
    // شغّل الفحص
    const results = await runCustomScan(input.target);
    
    // احفظ النتائج
    const jobId = await createScanJob({
      userId: ctx.user.id,
      tool: "custom",
      target: input.target,
      results,
    });
    
    return { jobId, results };
  }),

// 2. في client/src/pages/Scans.tsx:
const customScan = trpc.scans.customScan.useMutation({
  onSuccess: (data) => {
    toast.success("Scan completed!");
    // عرّض النتائج
  },
});

// 3. في الواجهة:
<Button onClick={() => customScan.mutate({ target })}>
  Run Custom Scan
</Button>
```

### مثال: إضافة تنبيه جديد

```typescript
// في server/routers.ts:
createAlert: protectedProcedure
  .input(z.object({
    title: z.string(),
    severity: z.enum(["low", "medium", "high", "critical"]),
    description: z.string(),
  }))
  .mutation(async ({ ctx, input }) => {
    const id = await createAlert({
      userId: ctx.user.id,
      title: input.title,
      severity: input.severity,
      description: input.description,
      read: false,
    });
    return { id };
  }),
```

---

## 📞 الدعم والمساعدة

- **مشاكل Manus**: https://help.manus.im
- **مشاكل قاعدة البيانات**: تحقق من DATABASE_URL
- **مشاكل API**: تحقق من API Keys في Secrets
- **مشاكل الكود**: استخدم `pnpm test` و `npx tsc --noEmit`

---

**آخر تحديث**: 2026-04-02
**الإصدار**: 1.0.0
