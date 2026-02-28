'use client'

import React from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiGlobe, FiLoader, FiCheckCircle, FiAlertCircle, FiTrendingUp } from 'react-icons/fi'
import { FaTwitter, FaLinkedin } from 'react-icons/fa'

interface Competitor {
  id: string
  name: string
  website: string
  twitter: string
  linkedin: string
  dimensions: string[]
  addedDate: string
}

interface DeepDiveModalProps {
  open: boolean
  onClose: () => void
  competitor: Competitor | null
  loading: boolean
  data: any
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

const SECTION_CONFIG = [
  { key: 'product_features', label: 'Product & Features' },
  { key: 'marketing_messaging', label: 'Marketing & Messaging' },
  { key: 'content_strategy', label: 'Content Strategy' },
  { key: 'social_engagement', label: 'Social Engagement' },
  { key: 'news_press', label: 'News & Press' },
  { key: 'customer_feedback', label: 'Customer Feedback' },
]

function SectionContent({ sectionData }: { sectionData: any }) {
  if (!sectionData) return <p className="text-sm text-muted-foreground">No data available.</p>

  const findings = Array.isArray(sectionData?.findings) ? sectionData.findings : []

  return (
    <div className="space-y-4">
      {sectionData?.summary && (
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Summary</p>
          {renderMarkdown(sectionData.summary)}
        </div>
      )}

      {findings.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Findings</p>
          <div className="space-y-2">
            {findings.map((f: any, i: number) => (
              <div key={i} className="border border-border/50 rounded-lg p-3 bg-white/30">
                <p className="text-sm mb-1">{f?.finding ?? ''}</p>
                {f?.evidence && <p className="text-xs text-muted-foreground italic mb-1">Evidence: {f.evidence}</p>}
                {f?.significance && (
                  <Badge variant="secondary" className="text-[10px]">{f.significance}</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {sectionData?.strengths && (
          <div className="border border-green-200/50 rounded-lg p-3 bg-green-50/30">
            <p className="text-xs font-medium text-green-700 mb-1 flex items-center gap-1">
              <FiCheckCircle className="h-3 w-3" /> Strengths
            </p>
            <p className="text-xs text-foreground">{sectionData.strengths}</p>
          </div>
        )}
        {sectionData?.weaknesses && (
          <div className="border border-red-200/50 rounded-lg p-3 bg-red-50/30">
            <p className="text-xs font-medium text-red-700 mb-1 flex items-center gap-1">
              <FiAlertCircle className="h-3 w-3" /> Weaknesses
            </p>
            <p className="text-xs text-foreground">{sectionData.weaknesses}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function DeepDiveModal({ open, onClose, competitor, loading, data }: DeepDiveModalProps) {
  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose() }}>
      <SheetContent className="w-full sm:max-w-2xl p-0 overflow-hidden">
        <div className="flex flex-col h-full">
          <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/50 shrink-0">
            <SheetTitle className="text-lg">{competitor?.name ?? 'Deep Dive Analysis'}</SheetTitle>
            {competitor && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                {competitor.website && (
                  <a href={competitor.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                    <FiGlobe className="h-3 w-3" /> {competitor.website}
                  </a>
                )}
                {competitor.twitter && (
                  <span className="flex items-center gap-1"><FaTwitter className="h-3 w-3" /> {competitor.twitter}</span>
                )}
                {competitor.linkedin && (
                  <a href={competitor.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                    <FaLinkedin className="h-3 w-3" /> LinkedIn
                  </a>
                )}
              </div>
            )}
            {data?.analysis_date && (
              <p className="text-xs text-muted-foreground mt-1">Analyzed: {new Date(data.analysis_date).toLocaleString()}</p>
            )}
          </SheetHeader>

          <ScrollArea className="flex-1 px-6 py-4">
            {loading ? (
              <div className="space-y-6">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <FiLoader className="h-5 w-5 animate-spin text-primary" />
                  <div>
                    <p className="text-sm font-medium">Analyzing {competitor?.name ?? 'competitor'}...</p>
                    <p className="text-xs text-muted-foreground">Researching all tracking dimensions in detail</p>
                  </div>
                </div>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ))}
              </div>
            ) : !data ? (
              <div className="flex items-center justify-center h-[40vh]">
                <p className="text-sm text-muted-foreground">Analysis will appear here once loaded.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {data?.overall_assessment && (
                  <Card className="bg-white/40 border border-border/50">
                    <CardContent className="pt-4">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                        <FiTrendingUp className="h-3.5 w-3.5" /> Overall Assessment
                      </p>
                      {renderMarkdown(data.overall_assessment)}
                    </CardContent>
                  </Card>
                )}

                <Accordion type="multiple" defaultValue={SECTION_CONFIG.map(s => s.key)} className="space-y-2">
                  {SECTION_CONFIG.map(({ key, label }) => (
                    <AccordionItem key={key} value={key} className="border border-border/50 rounded-lg overflow-hidden bg-white/30">
                      <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline">{label}</AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <SectionContent sectionData={data?.[key]} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                {Array.isArray(data?.strategic_recommendations) && data.strategic_recommendations.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Strategic Recommendations</p>
                      <div className="space-y-2">
                        {data.strategic_recommendations.map((rec: any, i: number) => (
                          <div key={i} className="border border-border/50 rounded-lg p-3 bg-white/30">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={(rec?.priority ?? '').toLowerCase() === 'high' ? 'destructive' : 'secondary'} className="text-[10px]">
                                {rec?.priority ?? 'N/A'}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium">{rec?.recommendation ?? ''}</p>
                            {rec?.rationale && <p className="text-xs text-muted-foreground mt-1">{rec.rationale}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  )
}
