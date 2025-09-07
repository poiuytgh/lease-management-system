import puppeteer from "puppeteer"
import { formatCurrency } from "@/lib/utils"
import dayjs from "@/lib/dayjs"

export interface ContractPDFData {
  contractNo: string
  tenant: {
    name: string
    email: string
    phone?: string
    address?: string
  }
  area: {
    name: string
    building?: string
    floor?: string
    sizeSqm?: number
  }
  startDate: Date
  endDate: Date
  rentAmount: number
  deposit: number
}

export interface BillPDFData {
  billId: string
  contractNo: string
  tenant: {
    name: string
    email: string
  }
  area: {
    name: string
  }
  billingDate: Date
  rent: number
  water: number
  electricity: number
  internet: number
  other: number
  total: number
  dueDate: Date
}

export class PDFGenerator {
  private async getBrowser() {
    return await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    })
  }

  async generateContractPDF(data: ContractPDFData): Promise<Buffer> {
    const browser = await this.getBrowser()
    const page = await browser.newPage()

    const html = this.generateContractHTML(data)

    await page.setContent(html, { waitUntil: "networkidle0" })

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "15mm",
        bottom: "20mm",
        left: "15mm",
      },
    })

    await browser.close()
    return pdf
  }

  async generateBillPDF(data: BillPDFData): Promise<Buffer> {
    const browser = await this.getBrowser()
    const page = await browser.newPage()

    const html = this.generateBillHTML(data)

    await page.setContent(html, { waitUntil: "networkidle0" })

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "15mm",
        right: "15mm",
        bottom: "15mm",
        left: "15mm",
      },
    })

    await browser.close()
    return pdf
  }

  private generateContractHTML(data: ContractPDFData): string {
    return `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>สัญญาเช่าพื้นที่ ${data.contractNo}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Sarabun', sans-serif;
            font-size: 14px;
            line-height: 1.6;
            color: #333;
            background: white;
          }
          
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 700;
            color: #2563eb;
            margin-bottom: 10px;
          }
          
          .contract-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
          }
          
          .info-section {
            flex: 1;
          }
          
          .info-section h3 {
            font-size: 16px;
            font-weight: 600;
            color: #1e40af;
            margin-bottom: 10px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
          }
          
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          
          .info-label {
            font-weight: 500;
            width: 120px;
            color: #64748b;
          }
          
          .info-value {
            flex: 1;
            font-weight: 400;
          }
          
          .terms {
            margin-top: 30px;
          }
          
          .terms h2 {
            font-size: 18px;
            font-weight: 600;
            color: #1e40af;
            margin-bottom: 20px;
            text-align: center;
          }
          
          .term-item {
            margin-bottom: 15px;
            padding: 10px;
            background: #f1f5f9;
            border-left: 4px solid #2563eb;
          }
          
          .signatures {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
          }
          
          .signature-box {
            text-align: center;
            width: 200px;
          }
          
          .signature-line {
            border-top: 1px solid #333;
            margin-top: 60px;
            padding-top: 10px;
          }
          
          .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>สัญญาเช่าพื้นที่</h1>
          <p>เลขที่สัญญา: ${data.contractNo}</p>
        </div>

        <div class="contract-info">
          <div class="info-section">
            <h3>ข้อมูลผู้เช่า</h3>
            <div class="info-row">
              <span class="info-label">ชื่อ:</span>
              <span class="info-value">${data.tenant.name}</span>
            </div>
            <div class="info-row">
              <span class="info-label">อีเมล:</span>
              <span class="info-value">${data.tenant.email}</span>
            </div>
            ${
              data.tenant.phone
                ? `
            <div class="info-row">
              <span class="info-label">โทรศัพท์:</span>
              <span class="info-value">${data.tenant.phone}</span>
            </div>
            `
                : ""
            }
            ${
              data.tenant.address
                ? `
            <div class="info-row">
              <span class="info-label">ที่อยู่:</span>
              <span class="info-value">${data.tenant.address}</span>
            </div>
            `
                : ""
            }
          </div>

          <div class="info-section">
            <h3>ข้อมูลพื้นที่</h3>
            <div class="info-row">
              <span class="info-label">ชื่อพื้นที่:</span>
              <span class="info-value">${data.area.name}</span>
            </div>
            ${
              data.area.building
                ? `
            <div class="info-row">
              <span class="info-label">อาคาร:</span>
              <span class="info-value">${data.area.building}</span>
            </div>
            `
                : ""
            }
            ${
              data.area.floor
                ? `
            <div class="info-row">
              <span class="info-label">ชั้น:</span>
              <span class="info-value">${data.area.floor}</span>
            </div>
            `
                : ""
            }
            ${
              data.area.sizeSqm
                ? `
            <div class="info-row">
              <span class="info-label">ขนาด:</span>
              <span class="info-value">${data.area.sizeSqm} ตร.ม.</span>
            </div>
            `
                : ""
            }
          </div>
        </div>

        <div class="contract-info">
          <div class="info-section">
            <h3>รายละเอียดสัญญา</h3>
            <div class="info-row">
              <span class="info-label">วันที่เริ่มต้น:</span>
              <span class="info-value">${dayjs(data.startDate).format("DD/MM/YYYY")}</span>
            </div>
            <div class="info-row">
              <span class="info-label">วันที่สิ้นสุด:</span>
              <span class="info-value">${dayjs(data.endDate).format("DD/MM/YYYY")}</span>
            </div>
            <div class="info-row">
              <span class="info-label">ค่าเช่าต่อเดือน:</span>
              <span class="info-value">${formatCurrency(data.rentAmount)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">เงินมัดจำ:</span>
              <span class="info-value">${formatCurrency(data.deposit)}</span>
            </div>
          </div>
        </div>

        <div class="terms">
          <h2>เงื่อนไขและข้อตกลง</h2>
          
          <div class="term-item">
            <strong>1. การชำระค่าเช่า:</strong> ผู้เช่าต้องชำระค่าเช่าภายในวันที่ 5 ของทุกเดือน หากชำระล่าช้าจะมีค่าปรับวันละ 50 บาท
          </div>
          
          <div class="term-item">
            <strong>2. การใช้พื้นที่:</strong> ผู้เช่าต้องใช้พื้นที่ตามวัตถุประสงค์ที่ระบุในสัญญา และไม่ก่อให้เกิดความเดือดร้อนแก่ผู้อื่น
          </div>
          
          <div class="term-item">
            <strong>3. การบำรุงรักษา:</strong> ผู้เช่าต้องดูแลรักษาพื้นที่ให้อยู่ในสภาพดี หากเกิดความเสียหายจากการใช้งานผู้เช่าต้องรับผิดชอบ
          </div>
          
          <div class="term-item">
            <strong>4. การยกเลิกสัญญา:</strong> หากต้องการยกเลิกสัญญาก่อนกำหนด ต้องแจ้งล่วงหน้า 30 วัน และอาจมีค่าปรับตามที่กำหนด
          </div>
          
          <div class="term-item">
            <strong>5. เงินมัดจำ:</strong> เงินมัดจำจะคืนให้ภายใน 30 วัน หลังจากส่งมอบพื้นที่ หักค่าเสียหายและค่าใช้จ่ายที่เกิดขึ้น (ถ้ามี)
          </div>
        </div>

        <div class="signatures">
          <div class="signature-box">
            <div class="signature-line">
              <strong>ผู้ให้เช่า</strong><br>
              วันที่: ${dayjs().format("DD/MM/YYYY")}
            </div>
          </div>
          
          <div class="signature-box">
            <div class="signature-line">
              <strong>ผู้เช่า</strong><br>
              (${data.tenant.name})<br>
              วันที่: ${dayjs().format("DD/MM/YYYY")}
            </div>
          </div>
        </div>

        <div class="footer">
          <p>สัญญาฉบับนี้จัดทำขึ้นเป็นสองฉบับ มีข้อความตรงกัน คู่สัญญาต่างถือไว้ฝ่ายละหนึ่งฉบับ</p>
          <p>สร้างเมื่อ: ${dayjs().format("DD/MM/YYYY HH:mm:ss")}</p>
        </div>
      </body>
      </html>
    `
  }

  private generateBillHTML(data: BillPDFData): string {
    return `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>ใบแจ้งหนี้ ${data.billId}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Sarabun', sans-serif;
            font-size: 14px;
            line-height: 1.6;
            color: #333;
            background: white;
          }
          
          .header {
            text-align: center;
            margin-bottom: 30px;
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: white;
            padding: 20px;
            border-radius: 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 5px;
          }
          
          .bill-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
          }
          
          .info-section {
            flex: 1;
          }
          
          .info-section h3 {
            font-size: 16px;
            font-weight: 600;
            color: #1e40af;
            margin-bottom: 10px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
          }
          
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          
          .info-label {
            font-weight: 500;
            width: 120px;
            color: #64748b;
          }
          
          .info-value {
            flex: 1;
            font-weight: 400;
          }
          
          .bill-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .bill-table th {
            background: #2563eb;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
          }
          
          .bill-table td {
            padding: 12px 15px;
            border-bottom: 1px solid #e2e8f0;
          }
          
          .bill-table tr:nth-child(even) {
            background: #f8fafc;
          }
          
          .amount {
            text-align: right;
            font-weight: 500;
          }
          
          .total-row {
            background: #1e40af !important;
            color: white;
            font-weight: 600;
          }
          
          .total-row td {
            border-bottom: none;
          }
          
          .payment-info {
            background: #fef3c7;
            border: 2px solid #f59e0b;
            border-radius: 8px;
            padding: 20px;
            margin-top: 20px;
          }
          
          .payment-info h3 {
            color: #92400e;
            margin-bottom: 10px;
          }
          
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ใบแจ้งหนี้</h1>
          <p>เลขที่: ${data.billId}</p>
        </div>

        <div class="bill-info">
          <div class="info-section">
            <h3>ข้อมูลผู้เช่า</h3>
            <div class="info-row">
              <span class="info-label">ชื่อ:</span>
              <span class="info-value">${data.tenant.name}</span>
            </div>
            <div class="info-row">
              <span class="info-label">อีเมล:</span>
              <span class="info-value">${data.tenant.email}</span>
            </div>
            <div class="info-row">
              <span class="info-label">พื้นที่:</span>
              <span class="info-value">${data.area.name}</span>
            </div>
          </div>

          <div class="info-section">
            <h3>รายละเอียดบิล</h3>
            <div class="info-row">
              <span class="info-label">สัญญาเลขที่:</span>
              <span class="info-value">${data.contractNo}</span>
            </div>
            <div class="info-row">
              <span class="info-label">วันที่ออกบิล:</span>
              <span class="info-value">${dayjs(data.billingDate).format("DD/MM/YYYY")}</span>
            </div>
            <div class="info-row">
              <span class="info-label">กำหนดชำระ:</span>
              <span class="info-value">${dayjs(data.dueDate).format("DD/MM/YYYY")}</span>
            </div>
          </div>
        </div>

        <table class="bill-table">
          <thead>
            <tr>
              <th>รายการ</th>
              <th>จำนวนเงิน</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>ค่าเช่าพื้นที่</td>
              <td class="amount">${formatCurrency(data.rent)}</td>
            </tr>
            ${
              data.water > 0
                ? `
            <tr>
              <td>ค่าน้ำ</td>
              <td class="amount">${formatCurrency(data.water)}</td>
            </tr>
            `
                : ""
            }
            ${
              data.electricity > 0
                ? `
            <tr>
              <td>ค่าไฟฟ้า</td>
              <td class="amount">${formatCurrency(data.electricity)}</td>
            </tr>
            `
                : ""
            }
            ${
              data.internet > 0
                ? `
            <tr>
              <td>ค่าอินเทอร์เน็ต</td>
              <td class="amount">${formatCurrency(data.internet)}</td>
            </tr>
            `
                : ""
            }
            ${
              data.other > 0
                ? `
            <tr>
              <td>ค่าใช้จ่ายอื่นๆ</td>
              <td class="amount">${formatCurrency(data.other)}</td>
            </tr>
            `
                : ""
            }
            <tr class="total-row">
              <td><strong>รวมทั้งสิ้น</strong></td>
              <td class="amount"><strong>${formatCurrency(data.total)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="payment-info">
          <h3>ข้อมูลการชำระเงิน</h3>
          <p><strong>กรุณาชำระเงินภายในวันที่:</strong> ${dayjs(data.dueDate).format("DD/MM/YYYY")}</p>
          <p><strong>วิธีการชำระ:</strong> โอนเงินผ่าน PromptPay หรือชำระที่สำนักงาน</p>
          <p><strong>หมายเหตุ:</strong> หากชำระเงินล่าช้าจะมีค่าปรับวันละ 50 บาท</p>
        </div>

        <div class="footer">
          <p>ขอบคุณที่ใช้บริการ</p>
          <p>สร้างเมื่อ: ${dayjs().format("DD/MM/YYYY HH:mm:ss")}</p>
        </div>
      </body>
      </html>
    `
  }
}

export const pdfGenerator = new PDFGenerator()
