'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiDownload, FiTrendingUp, FiTrendingDown, FiMinus, FiChevronDown, FiChevronUp, FiArrowLeft } from 'react-icons/fi'

interface Report {
  id: string
  date: string
  competitors: string[]
  executiveSummary: string
  sections: any
  trendAnalysis: string
  recommendations: any[]
  pdfUrl?: string
}

interface ReportViewSectionProps {
  report: Report | null
  onBack: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInlineText(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInlineText(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInlineText(line)}</p>
      })}
    </div>
  )
}

function formatInlineText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function TrendIcon({ direction }: { direction: string }) {
  const d = (direction ?? '').toLowerCase()
  if (d.includes('up') || d.includes('increas') || d.includes('positive') || d.includes('rising')) {
    return <FiTrendingUp className="h-4 w-4 text-green-600" />
  }
  if (d.includes('down') || d.includes('decreas') || d.includes('negative') || d.includes('declining')) {
    return <FiTrendingDown className="h-4 w-4 text-red-500" />
  }
  return <FiMinus className="h-4 w-4 text-muted-foreground" />
}

function ImpactBadge({ impact }: { impact: string }) {
  const i = (impact ?? '').toLowerCase()
  if (i.includes('high')) return <Badge variant="destructive" className="text-[10px]">High</Badge>
  if (i.includes('medium') || i.includes('moderate')) return <Badge className="text-[10px] bg-amber-100 text-amber-800 hover:bg-amber-100">Medium</Badge>
  return <Badge variant="secondary" className="text-[10px]">Low</Badge>
}

const SECTION_TABS = [
  { key: 'product_features', label: 'Product & Features' },
  { key: 'marketing_messaging', label: 'Marketing & Messaging' },
  { key: 'content_strategy', label: 'Content Strategy' },
  { key: 'social_engagement', label: 'Social Engagement' },
  { key: 'news_press', label: 'News & Press' },
  { key: 'customer_feedback', label: 'Customer Feedback' },
]

function FindingRow({ finding }: { finding: any }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="border border-border/50 rounded-lg p-3 mb-2 bg-white/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="text-[10px] font-medium shrink-0">{finding?.competitor ?? 'Unknown'}</Badge>
            <ImpactBadge impact={finding?.impact ?? ''} />
          </div>
          <p className="text-sm">{finding?.finding ?? ''}</p>
        </div>
        {finding?.evidence && (
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0 shrink-0" onClick={() => setExpanded(!expanded)}>
            {expanded ? <FiChevronUp className="h-3.5 w-3.5" /> : <FiChevronDown className="h-3.5 w-3.5" />}
          </Button>
        )}
      </div>
      {expanded && finding?.evidence && (
        <div className="mt-2 pt-2 border-t border-border/30">
          <p className="text-xs text-muted-foreground italic">{finding.evidence}</p>
        </div>
      )}
    </div>
  )
}

export default function ReportViewSection({ report, onBack }: ReportViewSectionProps) {
  if (!report) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">No report selected. Generate or select a report to view.</p>
      </div>
    )
  }

  const sections = report.sections ?? {}

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
            <FiArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Competitive Intelligence Report</h2>
            <p className="text-sm text-muted-foreground">
              {report.date ? new Date(report.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown date'}
              {Array.isArray(report.competitors) && report.competitors.length > 0 && (
                <span> | {report.competitors.join(', ')}</span>
              )}
            </p>
          </div>
        </div>
        {report.pdfUrl && (
          <a href={report.pdfUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="gap-2">
              <FiDownload className="h-4 w-4" /> Download PDF
            </Button>
          </a>
        )}
      </div>

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Executive Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {renderMarkdown(report.executiveSummary ?? '')}
        </CardContent>
      </Card>

      <Tabs defaultValue="product_features" className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {SECTION_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key} className="text-xs flex-1 min-w-[120px]">{tab.label}</TabsTrigger>
          ))}
        </TabsList>

        {SECTION_TABS.map((tab) => {
          const sectionData = sections[tab.key]
          const findings = Array.isArray(sectionData?.findings) ? sectionData.findings : []

          return (
            <TabsContent key={tab.key} value={tab.key}>
              <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{tab.label}</CardTitle>
                    <div className="flex items-center gap-2">
                      <TrendIcon direction={sectionData?.trend_direction ?? ''} />
                      <span className="text-xs text-muted-foreground capitalize">{sectionData?.trend_direction ?? 'N/A'}</span>
                    </div>
                  </div>
                  {sectionData?.key_takeaway && (
                    <p className="text-sm text-muted-foreground italic mt-1">{sectionData.key_takeaway}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-[400px]">
                    {findings.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 text-center">No findings for this section.</p>
                    ) : (
                      findings.map((f: any, i: number) => <FindingRow key={i} finding={f} />)
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>

      {report.trendAnalysis && (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
              <FiTrendingUp className="h-4 w-4" /> Trend Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderMarkdown(report.trendAnalysis)}
          </CardContent>
        </Card>
      )}

      {Array.isArray(report.recommendations) && report.recommendations.length > 0 && (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Strategic Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report.recommendations.map((rec: any, i: number) => (
                <div key={i} className="border border-border/50 rounded-lg p-4 bg-white/40">
                  <div className="flex items-center gap-2 mb-2">
                    <ImpactBadge impact={rec?.priority ?? ''} />
                    <span className="text-xs text-muted-foreground uppercase">Priority: {rec?.priority ?? 'N/A'}</span>
                  </div>
                  <p className="text-sm font-medium mb-1">{rec?.recommendation ?? ''}</p>
                  {rec?.rationale && <p className="text-xs text-muted-foreground">{rec.rationale}</p>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
