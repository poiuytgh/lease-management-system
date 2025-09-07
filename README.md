# ระบบสัญญาเช่าพื้นที่ (Lease Contract Management System)

ระบบจัดการสัญญาเช่าพื้นที่แบบครบวงจร พัฒนาด้วย Next.js, Supabase, และ Prisma พร้อมระบบการแจ้งเตือนแบบเรียลไทม์และการชำระเงินผ่าน PromptPay

## ✨ คุณสมบัติหลัก

### สำหรับผู้เช่า (Tenant)
- 📊 แดชบอร์ดแสดงข้อมูลสัญญาและการชำระเงิน
- 📄 ดูและดาวน์โหลดสัญญาเป็น PDF
- 💰 ดูบิลและชำระเงินผ่าน PromptPay QR Code
- 📤 อัปโหลดสลิปการโอนเงิน
- 🐛 แจ้งปัญหาและติดตามสถานะ
- 👤 จัดการข้อมูลส่วนตัว
- 🔔 การแจ้งเตือนแบบเรียลไทม์

### สำหรับผู้ดูแลระบบ (Admin)
- 📈 แดshboard แสดง KPI และสถิติ
- 📋 จัดการสัญญาเช่า (สร้าง/แก้ไข/ต่ออายุ/ยกเลิก)
- 🏢 จัดการพื้นที่และหน่วย
- 💳 ตรวจสอบและอนุมัติการชำระเงิน
- 🎫 จัดการปัญหาและตอบกลับ
- 👥 จัดการผู้ใช้และสิทธิ์
- 📊 รายงานและส่งออกข้อมูล
- 🔍 Audit Log ติดตามการเปลี่ยนแปลง

## 🛠 เทคโนโลยีที่ใช้

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Database**: Supabase PostgreSQL + Prisma ORM
- **Authentication**: Supabase Auth
- **UI**: Tailwind CSS + shadcn/ui + DaisyUI
- **Real-time**: Supabase Realtime
- **Storage**: Supabase Storage
- **PDF Generation**: Puppeteer
- **Payment**: PromptPay QR Code
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **Date**: dayjs (Thai locale)

## 🚀 การติดตั้งและใช้งาน

### 1. ติดตั้ง Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. ตั้งค่า Supabase Project

1. สร้างโปรเจค Supabase ใหม่ที่ [supabase.com](https://supabase.com)
2. เปิดใช้งาน Email Authentication
3. สร้าง Storage Buckets:
   - `contracts` (สำหรับไฟล์สัญญา)
   - `slips` (สำหรับสลิปการโอน)
   - `issues` (สำหรับรูปภาพปัญหา)

### 3. ตั้งค่า Environment Variables

สร้างไฟล์ `.env.local`:

\`\`\`env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database
DATABASE_URL=your_database_url

# App
SITE_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
\`\`\`

### 4. ตั้งค่าฐานข้อมูล

\`\`\`bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Seed initial data
npm run db:seed
\`\`\`

### 5. รันแอปพลิเคชัน

\`\`\`bash
# Development
npm run dev

# Production
npm run build
npm start
\`\`\`

## 🔐 ระบบสิทธิ์ (RBAC)

### บทบาทผู้ใช้
- **ADMIN**: สิทธิ์เต็มในการจัดการระบบ
- **STAFF**: จัดการข้อมูลพื้นฐาน (ไม่รวมการจัดการผู้ใช้)
- **READONLY**: ดูข้อมูลเท่านั้น
- **USER**: ผู้เช่า (เข้าถึงข้อมูลของตนเองเท่านั้น)

### การป้องกันเส้นทาง
- `/admin/**` - เฉพาะ ADMIN, STAFF, READONLY
- `/dashboard` - ผู้ใช้ที่เข้าสู่ระบบแล้ว
- API Routes มีการตรวจสอบสิทธิ์ทุกเส้นทาง

## 📁 โครงสร้างโปรเจค

\`\`\`
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   ├── bills/             # Bill management
│   ├── dashboard/         # User dashboard
│   └── issues/            # Issue reporting
├── components/            # React components
│   ├── admin/            # Admin components
│   ├── auth/             # Auth components
│   ├── bills/            # Bill components
│   └── ui/               # UI components
├── lib/                  # Utilities
│   ├── supabase/         # Supabase clients
│   ├── auth.ts           # Auth utilities
│   ├── notifications.ts  # Notification system
│   ├── pdf.ts           # PDF generation
│   ├── promptpay.ts     # PromptPay integration
│   └── storage.ts       # File storage
├── prisma/              # Database schema
└── scripts/             # Utility scripts
\`\`\`

## 🔧 การกำหนดค่าเพิ่มเติม

### Supabase Storage Policies

ตั้งค่า RLS (Row Level Security) policies:

\`\`\`sql
-- Contracts bucket - Admin only
CREATE POLICY "Admin can manage contracts" ON storage.objects
FOR ALL USING (bucket_id = 'contracts' AND auth.jwt() ->> 'role' IN ('ADMIN', 'STAFF'));

-- Slips bucket - Users can upload their own slips
CREATE POLICY "Users can upload slips" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'slips' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Issues bucket - Users can upload issue images
CREATE POLICY "Users can upload issue images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'issues' AND auth.uid()::text = (storage.foldername(name))[1]);
\`\`\`

### การตั้งค่า Email Templates

ปรับแต่ง Email templates ใน Supabase Dashboard:
- Confirm signup
- Reset password
- Magic link

## 📊 การใช้งาน

### สำหรับผู้เช่า
1. สมัครสมาชิกและยืนยันอีเมล
2. เข้าสู่ระบบและดูข้อมูลสัญญา
3. ชำระค่าเช่าผ่าน PromptPay
4. อัปโหลดสลิปการโอน
5. แจ้งปัญหาเมื่อจำเป็น

### สำหรับผู้ดูแล
1. เข้าสู่ระบบด้วยบัญชี Admin
2. จัดการพื้นที่และสัญญา
3. ตรวจสอบการชำระเงิน
4. ตอบกลับปัญหาของผู้เช่า
5. ดูรายงานและสถิติ

## 🚀 การ Deploy

### Vercel (แนะนำ)

1. Push โค้ดไปยัง GitHub
2. เชื่อมต่อ repository กับ Vercel
3. ตั้งค่า Environment Variables
4. Deploy

### การตั้งค่า Production

\`\`\`env
# Production environment variables
SITE_URL=https://your-domain.com
NODE_ENV=production
\`\`\`

## 🔒 ความปลอดภัย

- ✅ Row Level Security (RLS) บน Supabase
- ✅ API Route protection
- ✅ Middleware authentication
- ✅ Input validation ด้วย Zod
- ✅ File upload restrictions
- ✅ Audit logging
- ⚠️ **ห้าม** expose Service Role Key บน client-side

## 🐛 การแก้ไขปัญหา

### ปัญหาที่พบบ่อย

1. **Database connection error**
   - ตรวจสอบ DATABASE_URL
   - รัน `npm run db:push`

2. **Authentication error**
   - ตรวจสอบ Supabase keys
   - ตรวจสอบ Email confirmation

3. **File upload error**
   - ตรวจสอบ Storage buckets
   - ตรวจสอบ RLS policies

4. **PDF generation error**
   - ตรวจสอบ Puppeteer dependencies
   - เพิ่ม memory limit สำหรับ production

## 📝 License

MIT License - ดูไฟล์ LICENSE สำหรับรายละเอียด

## 🤝 การสนับสนุน

หากพบปัญหาหรือต้องการความช่วยเหลือ:
1. เปิด Issue บน GitHub
2. ตรวจสอบ Documentation
3. ติดต่อทีมพัฒนา

---

พัฒนาด้วย ❤️ สำหรับการจัดการสัญญาเช่าที่มีประสิทธิภาพ
\`\`\`

```env file="" isHidden
