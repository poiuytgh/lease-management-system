import generatePayload from "promptpay-qr"
import QRCode from "qrcode"

export interface PromptPayOptions {
  phoneNumber?: string
  nationalId?: string
  eWallet?: string
  amount?: number
}

export class PromptPayService {
  private defaultPhoneNumber = "0123456789" // Replace with actual business phone

  async generateQR(options: PromptPayOptions): Promise<string> {
    try {
      const { phoneNumber, nationalId, eWallet, amount } = options

      // Use phone number as default identifier
      const identifier = phoneNumber || nationalId || eWallet || this.defaultPhoneNumber

      // Generate PromptPay payload
      const payload = generatePayload(identifier, { amount })

      // Generate QR code as base64 data URL
      const qrCodeDataURL = await QRCode.toDataURL(payload, {
        type: "image/png",
        quality: 0.92,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
        width: 256,
      })

      return qrCodeDataURL
    } catch (error) {
      console.error("Error generating PromptPay QR:", error)
      throw new Error("ไม่สามารถสร้าง QR Code ได้")
    }
  }

  async generateQRBuffer(options: PromptPayOptions): Promise<Buffer> {
    try {
      const { phoneNumber, nationalId, eWallet, amount } = options

      const identifier = phoneNumber || nationalId || eWallet || this.defaultPhoneNumber
      const payload = generatePayload(identifier, { amount })

      // Generate QR code as buffer
      const qrBuffer = await QRCode.toBuffer(payload, {
        type: "png",
        quality: 0.92,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
        width: 256,
      })

      return qrBuffer
    } catch (error) {
      console.error("Error generating PromptPay QR buffer:", error)
      throw new Error("ไม่สามารถสร้าง QR Code ได้")
    }
  }

  validatePhoneNumber(phoneNumber: string): boolean {
    // Thai phone number validation
    const phoneRegex = /^(\+66|66|0)[0-9]{8,9}$/
    return phoneRegex.test(phoneNumber.replace(/[-\s]/g, ""))
  }

  validateNationalId(nationalId: string): boolean {
    // Thai national ID validation (13 digits)
    const idRegex = /^[0-9]{13}$/
    return idRegex.test(nationalId.replace(/[-\s]/g, ""))
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount)
  }
}

export const promptPayService = new PromptPayService()
