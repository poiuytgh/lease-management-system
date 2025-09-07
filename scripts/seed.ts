import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting database seed...")

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com"
  const hashedPassword = await bcrypt.hash("admin123", 10)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      username: "admin",
      password: hashedPassword,
      role: "ADMIN",
    },
  })

  console.log("✅ Created admin user:", admin.email)

  // Create staff user
  const staff = await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      email: "staff@example.com",
      username: "staff",
      password: hashedPassword,
      role: "STAFF",
    },
  })

  console.log("✅ Created staff user:", staff.email)

  // Create regular user
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      username: "testuser",
      password: hashedPassword,
      role: "USER",
      phone: "0812345678",
      address: "123 ถนนทดสอบ เขตทดสอบ กรุงเทพฯ 10100",
    },
  })

  console.log("✅ Created regular user:", user.email)

  // Create sample areas
  const areas = await Promise.all([
    prisma.area.upsert({
      where: { id: "area-1" },
      update: {},
      create: {
        id: "area-1",
        name: "A101",
        building: "อาคาร A",
        floor: "ชั้น 1",
        sizeSqm: 50,
        basePrice: 15000,
        status: "AVAILABLE",
      },
    }),
    prisma.area.upsert({
      where: { id: "area-2" },
      update: {},
      create: {
        id: "area-2",
        name: "A102",
        building: "อาคาร A",
        floor: "ชั้น 1",
        sizeSqm: 60,
        basePrice: 18000,
        status: "OCCUPIED",
      },
    }),
    prisma.area.upsert({
      where: { id: "area-3" },
      update: {},
      create: {
        id: "area-3",
        name: "B201",
        building: "อาคาร B",
        floor: "ชั้น 2",
        sizeSqm: 45,
        basePrice: 14000,
        status: "MAINTENANCE",
      },
    }),
  ])

  console.log("✅ Created sample areas")

  // Create sample contract
  const contract = await prisma.contract.upsert({
    where: { contractNo: "CON-2024-001" },
    update: {},
    create: {
      contractNo: "CON-2024-001",
      tenantId: user.id,
      areaId: areas[1].id,
      startDate: new Date("2024-01-01"),
      endDate: new Date("2024-12-31"),
      status: "ACTIVE",
      rentAmount: 18000,
      deposit: 36000,
    },
  })

  console.log("✅ Created sample contract")

  // Create sample bills
  const bills = await Promise.all([
    prisma.bill.create({
      data: {
        contractId: contract.id,
        billingDate: new Date("2024-01-01"),
        rent: 18000,
        water: 200,
        electricity: 590,
        internet: 300,
        total: 19090,
        status: "PAID",
        paymentDate: new Date("2024-01-05"),
      },
    }),
    prisma.bill.create({
      data: {
        contractId: contract.id,
        billingDate: new Date("2024-02-01"),
        rent: 18000,
        water: 180,
        electricity: 520,
        internet: 300,
        total: 19000,
        status: "UNPAID",
      },
    }),
  ])

  console.log("✅ Created sample bills")

  // Create sample issues
  const issues = await Promise.all([
    prisma.issue.create({
      data: {
        userId: user.id,
        title: "ปัญหาการเข้าสู่ระบบ",
        detail: "ไม่สามารถเข้าสู่ระบบได้ กรุณาช่วยตรวจสอบ",
        category: "login",
        status: "RESOLVED",
      },
    }),
    prisma.issue.create({
      data: {
        userId: user.id,
        title: "ปัญหาค่าไฟฟ้าสูงผิดปกติ",
        detail: "ค่าไฟฟ้าเดือนนี้สูงกว่าปกติมาก กรุณาตรวจสอบมิเตอร์",
        category: "payment",
        status: "IN_PROGRESS",
      },
    }),
  ])

  console.log("✅ Created sample issues")

  console.log("🎉 Database seed completed!")
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
