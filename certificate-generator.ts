import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import QRCode from "qrcode"

interface CertificateInput {
  candidateName: string
  eventName: string
  issueDate: string
  certificateId: string
  templateLayout: string
  primaryColor: string
  accentColor: string
  fontStyle: string
  verificationUrl: string
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return rgb(0.1, 0.2, 0.35)
  return rgb(
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255
  )
}

export async function generateCertificatePDF(input: CertificateInput): Promise<{ pdfBytes: Uint8Array; qrCodeData: string }> {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([842, 595]) // A4 Landscape
  const { width, height } = page.getSize()

  const primaryRgb = hexToRgb(input.primaryColor)
  const accentRgb = hexToRgb(input.accentColor)

  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
  const fontSerifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic)
  const fontSans = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const fontSansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman)

  const headingFont = input.fontStyle === "sans-serif" ? fontSans : fontSerif
  const bodyFont = input.fontStyle === "sans-serif" ? fontSansRegular : fontRegular

  // Generate QR Code
  const qrCodeDataUrl = await QRCode.toDataURL(input.verificationUrl, {
    width: 100,
    margin: 1,
    color: { dark: "#1B2A4A", light: "#FFFFFF" },
  })

  const qrImageBytes = Buffer.from(qrCodeDataUrl.split(",")[1], "base64")
  const qrImage = await pdfDoc.embedPng(qrImageBytes)

  if (input.templateLayout === "classic") {
    await drawClassicTemplate(page, width, height, input, primaryRgb, accentRgb, headingFont, fontSerifItalic, bodyFont, qrImage)
  } else if (input.templateLayout === "modern") {
    await drawModernTemplate(page, width, height, input, primaryRgb, accentRgb, fontSans, fontSansRegular, qrImage)
  } else {
    await drawAcademicTemplate(page, width, height, input, primaryRgb, accentRgb, headingFont, fontSerifItalic, bodyFont, qrImage)
  }

  const pdfBytes = await pdfDoc.save()
  return { pdfBytes: pdfBytes as Uint8Array, qrCodeData: qrCodeDataUrl }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function drawClassicTemplate(page: any, width: number, height: number, input: CertificateInput, primaryRgb: any, accentRgb: any, headingFont: any, italicFont: any, bodyFont: any, qrImage: any) {
  // Outer border
  page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor: primaryRgb, borderWidth: 3 })
  // Inner border
  page.drawRectangle({ x: 30, y: 30, width: width - 60, height: height - 60, borderColor: accentRgb, borderWidth: 1.5 })
  // Corner accents
  const corners = [[35, height - 35], [width - 55, height - 35], [35, 35], [width - 55, 35]]
  corners.forEach(([x, y]) => {
    page.drawRectangle({ x, y: y - 10, width: 20, height: 20, color: accentRgb })
  })

  // Header text
  const titleText = "CERTIFICATE"
  const titleWidth = headingFont.widthOfTextAtSize(titleText, 40)
  page.drawText(titleText, { x: (width - titleWidth) / 2, y: height - 110, size: 40, font: headingFont, color: primaryRgb })

  const ofText = "OF ACHIEVEMENT"
  const ofWidth = bodyFont.widthOfTextAtSize(ofText, 16)
  page.drawText(ofText, { x: (width - ofWidth) / 2, y: height - 135, size: 16, font: bodyFont, color: accentRgb })

  // Decorative line
  page.drawLine({ start: { x: width / 2 - 100, y: height - 155 }, end: { x: width / 2 + 100, y: height - 155 }, thickness: 1, color: accentRgb })

  // Presented to
  const presentedText = "This certificate is proudly presented to"
  const presentedWidth = bodyFont.widthOfTextAtSize(presentedText, 13)
  page.drawText(presentedText, { x: (width - presentedWidth) / 2, y: height - 195, size: 13, font: bodyFont, color: primaryRgb })

  // Candidate name
  const nameWidth = headingFont.widthOfTextAtSize(input.candidateName, 32)
  page.drawText(input.candidateName, { x: (width - nameWidth) / 2, y: height - 240, size: 32, font: headingFont, color: primaryRgb })

  // Name underline
  page.drawLine({ start: { x: width / 2 - 150, y: height - 250 }, end: { x: width / 2 + 150, y: height - 250 }, thickness: 1.5, color: accentRgb })

  // Event text
  const forText = "for successfully completing"
  const forWidth = bodyFont.widthOfTextAtSize(forText, 13)
  page.drawText(forText, { x: (width - forWidth) / 2, y: height - 285, size: 13, font: bodyFont, color: primaryRgb })

  const eventWidth = italicFont.widthOfTextAtSize(input.eventName, 20)
  page.drawText(input.eventName, { x: (width - eventWidth) / 2, y: height - 315, size: 20, font: italicFont, color: primaryRgb })

  // Date
  const dateText = `Issued on ${input.issueDate}`
  const dateWidth = bodyFont.widthOfTextAtSize(dateText, 11)
  page.drawText(dateText, { x: (width - dateWidth) / 2, y: height - 370, size: 11, font: bodyFont, color: primaryRgb })

  // Certificate ID
  const idText = `Certificate ID: ${input.certificateId}`
  const idWidth = bodyFont.widthOfTextAtSize(idText, 9)
  page.drawText(idText, { x: (width - idWidth) / 2, y: 55, size: 9, font: bodyFont, color: primaryRgb })

  // QR Code
  const qrDims = qrImage.scale(0.65)
  page.drawImage(qrImage, { x: width - 115, y: 45, width: qrDims.width, height: qrDims.height })

  // Signature line
  page.drawLine({ start: { x: 100, y: 100 }, end: { x: 280, y: 100 }, thickness: 1, color: primaryRgb })
  const sigText = "Authorized Signature"
  const sigWidth = bodyFont.widthOfTextAtSize(sigText, 10)
  page.drawText(sigText, { x: 190 - sigWidth / 2, y: 82, size: 10, font: bodyFont, color: primaryRgb })

  page.drawLine({ start: { x: width - 280, y: 100 }, end: { x: width - 100, y: 100 }, thickness: 1, color: primaryRgb })
  const dateLabel = "Date"
  const dateLabelWidth = bodyFont.widthOfTextAtSize(dateLabel, 10)
  page.drawText(dateLabel, { x: width - 190 - dateLabelWidth / 2, y: 82, size: 10, font: bodyFont, color: primaryRgb })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function drawModernTemplate(page: any, width: number, height: number, input: CertificateInput, primaryRgb: any, accentRgb: any, headingFont: any, bodyFont: any, qrImage: any) {
  // Left accent bar
  page.drawRectangle({ x: 0, y: 0, width: 8, height, color: accentRgb })

  // Top accent line
  page.drawRectangle({ x: 0, y: height - 4, width, height: 4, color: primaryRgb })

  // Header background
  page.drawRectangle({ x: 40, y: height - 130, width: width - 80, height: 80, color: primaryRgb })

  const titleText = "CERTIFICATE OF ACHIEVEMENT"
  const titleWidth = headingFont.widthOfTextAtSize(titleText, 24)
  page.drawText(titleText, {
    x: (width - titleWidth) / 2,
    y: height - 100,
    size: 24,
    font: headingFont,
    color: rgb(1, 1, 1),
  })

  // Candidate name
  const nameWidth = headingFont.widthOfTextAtSize(input.candidateName, 36)
  page.drawText(input.candidateName, { x: (width - nameWidth) / 2, y: height - 210, size: 36, font: headingFont, color: primaryRgb })

  // Accent line under name
  page.drawRectangle({ x: width / 2 - 60, y: height - 225, width: 120, height: 3, color: accentRgb })

  // Body text
  const bodyLines = [
    "has successfully completed the program",
    input.eventName,
    `on ${input.issueDate}`,
  ]

  let yPos = height - 270
  bodyLines.forEach((line, i) => {
    const font = i === 1 ? headingFont : bodyFont
    const size = i === 1 ? 18 : 13
    const lineWidth = font.widthOfTextAtSize(line, size)
    page.drawText(line, { x: (width - lineWidth) / 2, y: yPos, size, font, color: primaryRgb })
    yPos -= (i === 1 ? 35 : 28)
  })

  // Certificate ID
  const idText = `ID: ${input.certificateId}`
  page.drawText(idText, { x: 50, y: 50, size: 9, font: bodyFont, color: primaryRgb })

  // QR Code
  const qrDims = qrImage.scale(0.65)
  page.drawImage(qrImage, { x: width - 110, y: 40, width: qrDims.width, height: qrDims.height })

  // Signature area
  page.drawLine({ start: { x: 120, y: 100 }, end: { x: 300, y: 100 }, thickness: 1.5, color: accentRgb })
  const sigText = "Authorized Signature"
  const sigWidth = bodyFont.widthOfTextAtSize(sigText, 10)
  page.drawText(sigText, { x: 210 - sigWidth / 2, y: 82, size: 10, font: bodyFont, color: primaryRgb })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function drawAcademicTemplate(page: any, width: number, height: number, input: CertificateInput, primaryRgb: any, accentRgb: any, headingFont: any, italicFont: any, bodyFont: any, qrImage: any) {
  // Double border
  page.drawRectangle({ x: 15, y: 15, width: width - 30, height: height - 30, borderColor: primaryRgb, borderWidth: 2.5 })
  page.drawRectangle({ x: 22, y: 22, width: width - 44, height: height - 44, borderColor: primaryRgb, borderWidth: 0.8 })

  // Top decorative band
  page.drawRectangle({ x: 22, y: height - 75, width: width - 44, height: 50, color: primaryRgb })

  const orgText = "CERTIFYPRO INSTITUTION"
  const orgWidth = headingFont.widthOfTextAtSize(orgText, 18)
  page.drawText(orgText, { x: (width - orgWidth) / 2, y: height - 58, size: 18, font: headingFont, color: rgb(1, 1, 1) })

  // Certificate title
  const titleText = "Certificate of Achievement"
  const titleWidth = italicFont.widthOfTextAtSize(titleText, 34)
  page.drawText(titleText, { x: (width - titleWidth) / 2, y: height - 130, size: 34, font: italicFont, color: primaryRgb })

  // Decorative lines
  page.drawLine({ start: { x: width / 2 - 120, y: height - 148 }, end: { x: width / 2 + 120, y: height - 148 }, thickness: 1, color: accentRgb })

  const presentedText = "This is to certify that"
  const presentedWidth = bodyFont.widthOfTextAtSize(presentedText, 13)
  page.drawText(presentedText, { x: (width - presentedWidth) / 2, y: height - 185, size: 13, font: bodyFont, color: primaryRgb })

  // Name
  const nameWidth = headingFont.widthOfTextAtSize(input.candidateName, 30)
  page.drawText(input.candidateName, { x: (width - nameWidth) / 2, y: height - 225, size: 30, font: headingFont, color: primaryRgb })

  page.drawLine({ start: { x: width / 2 - 140, y: height - 235 }, end: { x: width / 2 + 140, y: height - 235 }, thickness: 1.5, color: accentRgb })

  const completedText = "has successfully completed the requirements for"
  const completedWidth = bodyFont.widthOfTextAtSize(completedText, 12)
  page.drawText(completedText, { x: (width - completedWidth) / 2, y: height - 268, size: 12, font: bodyFont, color: primaryRgb })

  const eventWidth = italicFont.widthOfTextAtSize(input.eventName, 20)
  page.drawText(input.eventName, { x: (width - eventWidth) / 2, y: height - 300, size: 20, font: italicFont, color: primaryRgb })

  const dateText = `Given this ${input.issueDate}`
  const dateWidth = bodyFont.widthOfTextAtSize(dateText, 11)
  page.drawText(dateText, { x: (width - dateWidth) / 2, y: height - 345, size: 11, font: bodyFont, color: primaryRgb })

  // Signature lines
  page.drawLine({ start: { x: 80, y: 95 }, end: { x: 260, y: 95 }, thickness: 1, color: primaryRgb })
  const sigText = "Director"
  const sigWidth = bodyFont.widthOfTextAtSize(sigText, 10)
  page.drawText(sigText, { x: 170 - sigWidth / 2, y: 78, size: 10, font: bodyFont, color: primaryRgb })

  page.drawLine({ start: { x: width - 260, y: 95 }, end: { x: width - 80, y: 95 }, thickness: 1, color: primaryRgb })
  const regText = "Registrar"
  const regWidth = bodyFont.widthOfTextAtSize(regText, 10)
  page.drawText(regText, { x: width - 170 - regWidth / 2, y: 78, size: 10, font: bodyFont, color: primaryRgb })

  // Certificate ID
  const idText = `Certificate ID: ${input.certificateId}`
  const idWidth = bodyFont.widthOfTextAtSize(idText, 8)
  page.drawText(idText, { x: (width - idWidth) / 2, y: 50, size: 8, font: bodyFont, color: primaryRgb })

  // QR Code
  const qrDims = qrImage.scale(0.6)
  page.drawImage(qrImage, { x: width - 105, y: 42, width: qrDims.width, height: qrDims.height })
}
