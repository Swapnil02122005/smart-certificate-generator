import { NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ certId: string }> }
) {
  try {
    const { certId } = await params

    const result = await sql`
      SELECT c.certificate_id, c.candidate_name, c.event_name, c.issue_date, c.created_at,
             t.name as template_name
      FROM certificates c
      LEFT JOIN templates t ON c.template_id = t.id
      WHERE c.certificate_id = ${certId}
    `

    if (result.length === 0) {
      return NextResponse.json({ verified: false, error: "Certificate not found" }, { status: 404 })
    }

    const cert = result[0]
    return NextResponse.json({
      verified: true,
      certificate: {
        certificateId: cert.certificate_id,
        candidateName: cert.candidate_name,
        eventName: cert.event_name,
        issueDate: cert.issue_date,
        issuedAt: cert.created_at,
        templateName: cert.template_name,
      },
    })
  } catch (error) {
    console.error("Verify error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
