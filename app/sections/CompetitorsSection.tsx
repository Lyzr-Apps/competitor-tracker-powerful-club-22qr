'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { FiPlus, FiEdit2, FiTrash2, FiGlobe, FiSearch, FiExternalLink } from 'react-icons/fi'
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

interface CompetitorsSectionProps {
  competitors: Competitor[]
  onSave: (competitor: Competitor) => void
  onDelete: (id: string) => void
  onDeepDive: (competitor: Competitor) => void
}

const ALL_DIMENSIONS = [
  'Product & Features',
  'Marketing & Messaging',
  'Content Strategy',
  'Social Engagement',
  'News & Press',
  'Customer Feedback',
]

const emptyForm: Omit<Competitor, 'id' | 'addedDate'> = {
  name: '',
  website: '',
  twitter: '',
  linkedin: '',
  dimensions: [...ALL_DIMENSIONS],
}

export default function CompetitorsSection({ competitors, onSave, onDelete, onDeepDive }: CompetitorsSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [searchQuery, setSearchQuery] = useState('')

  const openAdd = () => {
    setEditingId(null)
    setForm({ ...emptyForm, dimensions: [...ALL_DIMENSIONS] })
    setDialogOpen(true)
  }

  const openEdit = (comp: Competitor) => {
    setEditingId(comp.id)
    setForm({ name: comp.name, website: comp.website, twitter: comp.twitter, linkedin: comp.linkedin, dimensions: [...comp.dimensions] })
    setDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!form.name.trim()) return
    const competitor: Competitor = {
      id: editingId || crypto.randomUUID(),
      name: form.name.trim(),
      website: form.website.trim(),
      twitter: form.twitter.trim(),
      linkedin: form.linkedin.trim(),
      dimensions: form.dimensions,
      addedDate: editingId ? competitors.find(c => c.id === editingId)?.addedDate ?? new Date().toISOString() : new Date().toISOString(),
    }
    onSave(competitor)
    setDialogOpen(false)
    setForm({ ...emptyForm, dimensions: [...ALL_DIMENSIONS] })
  }

  const toggleDimension = (dim: string) => {
    setForm(prev => ({
      ...prev,
      dimensions: prev.dimensions.includes(dim) ? prev.dimensions.filter(d => d !== dim) : [...prev.dimensions, dim],
    }))
  }

  const filtered = searchQuery.trim()
    ? competitors.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : competitors

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Competitors</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your competitive intelligence targets</p>
        </div>
        <Button onClick={openAdd} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <FiPlus className="h-4 w-4" /> Add Competitor
        </Button>
      </div>

      {competitors.length > 3 && (
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search competitors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="py-12 text-center">
            <FiGlobe className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h4 className="text-lg font-medium mb-2">{searchQuery ? 'No matching competitors' : 'No competitors added yet'}</h4>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery ? 'Try a different search term.' : 'Add competitors to start tracking their market moves.'}
            </p>
            {!searchQuery && (
              <Button onClick={openAdd} className="gap-2">
                <FiPlus className="h-4 w-4" /> Add Your First Competitor
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((comp) => (
            <Card key={comp.id} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{comp.name}</CardTitle>
                    <a href={comp.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5">
                      <FiExternalLink className="h-3 w-3" /> {comp.website}
                    </a>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(comp)}>
                      <FiEdit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => onDelete(comp.id)}>
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3 text-xs text-muted-foreground">
                  {comp.twitter && (
                    <span className="flex items-center gap-1"><FaTwitter className="h-3 w-3" /> {comp.twitter}</span>
                  )}
                  {comp.linkedin && (
                    <a href={comp.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                      <FaLinkedin className="h-3 w-3" /> LinkedIn
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {Array.isArray(comp.dimensions) && comp.dimensions.map((dim) => (
                    <Badge key={dim} variant="secondary" className="text-[10px]">{dim}</Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Added {new Date(comp.addedDate).toLocaleDateString()}</span>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs h-8" onClick={() => onDeepDive(comp)}>
                    <FiSearch className="h-3 w-3" /> Deep Dive
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Competitor' : 'Add Competitor'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="comp-name">Company Name *</Label>
              <Input
                id="comp-name"
                placeholder="e.g., Acme Inc."
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="comp-website">Website URL</Label>
              <Input
                id="comp-website"
                placeholder="https://example.com"
                value={form.website}
                onChange={(e) => setForm(prev => ({ ...prev, website: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="comp-twitter">Twitter Handle</Label>
                <Input
                  id="comp-twitter"
                  placeholder="@handle"
                  value={form.twitter}
                  onChange={(e) => setForm(prev => ({ ...prev, twitter: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="comp-linkedin">LinkedIn URL</Label>
                <Input
                  id="comp-linkedin"
                  placeholder="https://linkedin.com/company/..."
                  value={form.linkedin}
                  onChange={(e) => setForm(prev => ({ ...prev, linkedin: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Tracking Dimensions</Label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_DIMENSIONS.map((dim) => (
                  <label key={dim} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={form.dimensions.includes(dim)}
                      onCheckedChange={() => toggleDimension(dim)}
                    />
                    {dim}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!form.name.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {editingId ? 'Update' : 'Add'} Competitor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
