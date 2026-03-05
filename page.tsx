"use client"

import useSWR from "swr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import type { Template } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function TemplatePreview({ template }: { template: Template }) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
      <div
        className="h-48 relative flex items-center justify-center"
        style={{ backgroundColor: template.primary_color + "10" }}
      >
        {/* Mini certificate preview */}
        <div
          className="w-[200px] h-[140px] rounded shadow-md flex flex-col items-center justify-center p-3"
          style={{
            backgroundColor: "#fff",
            border: `2px solid ${template.primary_color}`,
          }}
        >
          <div
            className="text-[8px] font-bold uppercase tracking-wider mb-1"
            style={{ color: template.primary_color }}
          >
            Certificate of Achievement
          </div>
          <div
            className="w-12 h-[1px] mb-1"
            style={{ backgroundColor: template.accent_color }}
          />
          <div
            className="text-[10px] font-bold"
            style={{
              color: template.primary_color,
              fontFamily: template.font_style === "serif" ? "serif" : "sans-serif",
            }}
          >
            Candidate Name
          </div>
          <div
            className="w-16 h-[1px] my-1"
            style={{ backgroundColor: template.accent_color }}
          />
          <div className="text-[6px]" style={{ color: template.primary_color }}>
            Event Name Here
          </div>
          <div className="flex gap-4 mt-2">
            <div className="w-10 h-[0.5px]" style={{ backgroundColor: template.primary_color }} />
            <div className="w-10 h-[0.5px]" style={{ backgroundColor: template.primary_color }} />
          </div>
        </div>
        {template.is_default && (
          <Badge className="absolute top-3 right-3" variant="default">Default</Badge>
        )}
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-foreground">{template.name}</CardTitle>
        <CardDescription>{template.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: template.primary_color }} />
            <span className="text-muted-foreground">Primary</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: template.accent_color }} />
            <span className="text-muted-foreground">Accent</span>
          </div>
          <Badge variant="outline" className="ml-auto">
            {template.font_style}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

export default function TemplatesPage() {
  const { data, isLoading } = useSWR("/api/admin/templates", fetcher)
  const templates: Template[] = data?.templates || []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-foreground">Certificate Templates</h1>
        <p className="text-muted-foreground">Browse available certificate designs</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-48" />
              <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((t) => (
            <TemplatePreview key={t.id} template={t} />
          ))}
        </div>
      )}
    </div>
  )
}
