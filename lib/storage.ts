import { createClient } from "@/lib/supabase/server"

export type StorageBucket = "contracts" | "slips" | "issues" | "avatars"

export class StorageService {
  private supabase = createClient()

  async uploadFile(bucket: StorageBucket, path: string, file: File, options?: { upsert?: boolean }) {
    try {
      const { data, error } = await this.supabase.storage.from(bucket).upload(path, file, {
        upsert: options?.upsert || false,
      })

      if (error) throw error
      return data
    } catch (error) {
      console.error(`Error uploading file to ${bucket}:`, error)
      throw error
    }
  }

  async getSignedUrl(bucket: StorageBucket, path: string, expiresIn = 3600) {
    try {
      const { data, error } = await this.supabase.storage.from(bucket).createSignedUrl(path, expiresIn)

      if (error) throw error
      return data.signedUrl
    } catch (error) {
      console.error(`Error getting signed URL from ${bucket}:`, error)
      throw error
    }
  }

  // For buckets configured as public (optional)
  getPublicUrl(bucket: StorageBucket, path: string) {
    try {
      const { data } = this.supabase.storage.from(bucket).getPublicUrl(path)
      return data.publicUrl
    } catch (error) {
      console.error(`Error getting public URL from ${bucket}:`, error)
      throw error
    }
  }

  async deleteFile(bucket: StorageBucket, path: string) {
    try {
      const { error } = await this.supabase.storage.from(bucket).remove([path])

      if (error) throw error
      return true
    } catch (error) {
      console.error(`Error deleting file from ${bucket}:`, error)
      throw error
    }
  }

  async listFiles(bucket: StorageBucket, path?: string) {
    try {
      const { data, error } = await this.supabase.storage.from(bucket).list(path)

      if (error) throw error
      return data
    } catch (error) {
      console.error(`Error listing files from ${bucket}:`, error)
      throw error
    }
  }

  // Helper methods for specific file types
  generateContractPath(contractId: string, filename: string) {
    return `contracts/${contractId}/${filename}`
  }

  generateSlipPath(billId: string, filename: string) {
    return `slips/${billId}/${filename}`
  }

  generateIssuePath(issueId: string, filename: string) {
    return `issues/${issueId}/${filename}`
  }
}

export const storageService = new StorageService()
