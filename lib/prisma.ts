let PrismaClient: any
let prisma: any

try {
  // Try to import the generated PrismaClient
  const PrismaModule = require("@prisma/client")
  PrismaClient = PrismaModule.PrismaClient

  const globalForPrisma = globalThis as unknown as {
    prisma: any | undefined
    prismaUrl?: string
  }

  // Normalize DATABASE_URL to be safe with PgBouncer transaction pooling
  // Ensures we always use simple query protocol (no prepared statements)
  const rawUrl = process.env.DATABASE_URL as string
  const ensureParam = (url: string, key: string, value?: string) => {
    const has = new RegExp(`([?&])${key}(=|&|$)`, "i").test(url)
    if (has) return url
    const sep = url.includes("?") ? "&" : "?"
    return url + sep + (value ? `${key}=${value}` : key)
  }
  let normalizedUrl = rawUrl
  normalizedUrl = ensureParam(normalizedUrl, "pgbouncer", "true")
  normalizedUrl = ensureParam(normalizedUrl, "connection_limit", "1")
  normalizedUrl = ensureParam(normalizedUrl, "sslmode", "require")

  if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== normalizedUrl) {
    prisma = new PrismaClient({ datasources: { db: { url: normalizedUrl } } })
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = prisma
      globalForPrisma.prismaUrl = normalizedUrl
    }
  } else {
    prisma = globalForPrisma.prisma
  }

} catch (error) {
  // Fallback when PrismaClient is not available
  console.warn("PrismaClient not available, using mock implementation")

  // Create a mock Prisma client for development
  const createMockModel = (name: string) => ({
    findMany: async () => {
      console.log(`Mock ${name}.findMany called`)
      return []
    },
    findUnique: async () => {
      console.log(`Mock ${name}.findUnique called`)
      return null
    },
    findFirst: async () => {
      console.log(`Mock ${name}.findFirst called`)
      return null
    },
    create: async (data: any) => {
      console.log(`Mock ${name}.create called with:`, data)
      return { id: "mock-id", ...data.data }
    },
    update: async (params: any) => {
      console.log(`Mock ${name}.update called with:`, params)
      return { id: params.where.id, ...params.data }
    },
    delete: async (params: any) => {
      console.log(`Mock ${name}.delete called with:`, params)
      return { id: params.where.id }
    },
    count: async () => {
      console.log(`Mock ${name}.count called`)
      return 0
    },
  })

  prisma = {
    user: createMockModel("User"),
    area: createMockModel("Area"),
    contract: createMockModel("Contract"),
    bill: createMockModel("Bill"),
    issue: createMockModel("Issue"),
    notification: createMockModel("Notification"),
    auditLog: createMockModel("AuditLog"),
    $connect: async () => console.log("Mock Prisma connected"),
    $disconnect: async () => console.log("Mock Prisma disconnected"),
  }
}

export { prisma }
export default prisma
