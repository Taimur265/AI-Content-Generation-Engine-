'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { ContentIdea, TopicGeneratorInput } from '@/types'
import { Loader2, Calendar, Copy, Download, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import { copyToClipboard, downloadAsFile, generateCSV } from '@/lib/utils'

const CONTENT_GOALS = [
  { id: 'brand_awareness', label: 'Brand Awareness' },
  { id: 'lead_generation', label: 'Lead Generation' },
  { id: 'community_building', label: 'Community Building' },
  { id: 'product_sales', label: 'Product Sales' },
  { id: 'thought_leadership', label: 'Thought Leadership' },
  { id: 'customer_education', label: 'Customer Education' },
]

const INDUSTRIES = [
  'Real Estate',
  'Fitness Coach',
  'SaaS Product',
  'Restaurant',
  'E-commerce',
  'Healthcare',
  'Education',
  'Finance',
  'Travel',
  'Technology',
  'Fashion',
  'Food & Beverage',
  'Other',
]

export function TopicGenerator() {
  const [loading, setLoading] = useState(false)
  const [ideas, setIdeas] = useState<ContentIdea[]>([])
  const [expandedIdea, setExpandedIdea] = useState<number | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<TopicGeneratorInput>({
    industry: '',
    targetAudience: '',
    contentGoals: [],
    contentPillars: [],
    toneOfVoice: 'professional',
    productsToPromote: [],
    upcomingEvents: [],
  })

  const handleGoalToggle = (goalId: string) => {
    setFormData((prev) => ({
      ...prev,
      contentGoals: prev.contentGoals.includes(goalId)
        ? prev.contentGoals.filter((g) => g !== goalId)
        : [...prev.contentGoals, goalId],
    }))
  }

  const handleGenerate = async () => {
    if (!formData.industry || !formData.targetAudience || formData.contentGoals.length === 0) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in industry, target audience, and select at least one content goal.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate topics')
      }

      const data = await response.json()
      setIdeas(data.ideas)
      toast({
        title: 'Content Calendar Generated',
        description: `Successfully generated ${data.ideas.length} content ideas!`,
      })
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to generate content ideas. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopyIdea = async (idea: ContentIdea) => {
    const text = `Day ${idea.dayNumber}: ${idea.title}
Type: ${idea.contentType}
Platforms: ${idea.platformRecommendation.join(', ')}
Pillar: ${idea.contentPillar}

Hook: ${idea.hookLine}

Key Points:
${idea.keyPoints.map((point) => `- ${point}`).join('\n')}

CTA: ${idea.callToAction}
Best Time: ${idea.bestPostingTime}
Engagement: ${idea.engagementPrediction}`

    await copyToClipboard(text)
    toast({ title: 'Copied to clipboard' })
  }

  const handleExportCSV = () => {
    const csvData = ideas.map((idea) => ({
      Day: idea.dayNumber,
      Title: idea.title,
      Type: idea.contentType,
      Platforms: idea.platformRecommendation.join(', '),
      Pillar: idea.contentPillar,
      Hook: idea.hookLine,
      'Key Points': idea.keyPoints.join('; '),
      CTA: idea.callToAction,
      'Best Time': idea.bestPostingTime,
      Engagement: idea.engagementPrediction,
    }))
    const csv = generateCSV(csvData)
    downloadAsFile(csv, 'content-calendar.csv', 'text/csv')
    toast({ title: 'Exported to CSV' })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            30-Day Content Calendar Generator
          </CardTitle>
          <CardDescription>
            Generate unique, engaging content ideas based on your industry and audience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry/Niche *</Label>
              <Select
                value={formData.industry}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, industry: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((industry) => (
                    <SelectItem key={industry} value={industry.toLowerCase()}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tone">Tone of Voice</Label>
              <Select
                value={formData.toneOfVoice}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, toneOfVoice: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="inspirational">Inspirational</SelectItem>
                  <SelectItem value="informative">Informative</SelectItem>
                  <SelectItem value="humorous">Humorous</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience">Target Audience *</Label>
            <Textarea
              id="audience"
              placeholder="e.g., First-time homebuyers aged 25-35 in urban Pakistan"
              value={formData.targetAudience}
              onChange={(e) => setFormData((prev) => ({ ...prev, targetAudience: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Content Goals * (Select at least one)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CONTENT_GOALS.map((goal) => (
                <div key={goal.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={goal.id}
                    checked={formData.contentGoals.includes(goal.id)}
                    onCheckedChange={() => handleGoalToggle(goal.id)}
                  />
                  <Label htmlFor={goal.id} className="text-sm font-normal cursor-pointer">
                    {goal.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pillars">Content Pillars (Optional)</Label>
            <Input
              id="pillars"
              placeholder="e.g., Tips, Behind-the-scenes, Client stories, Industry news (comma-separated)"
              value={formData.contentPillars?.join(', ') || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  contentPillars: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="products">Products/Services to Promote (Optional)</Label>
            <Input
              id="products"
              placeholder="e.g., Property consultations, Investment packages (comma-separated)"
              value={formData.productsToPromote?.join(', ') || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  productsToPromote: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="events">Upcoming Events (Optional)</Label>
            <Input
              id="events"
              placeholder="e.g., Product launch Dec 15, Holiday sale (comma-separated)"
              value={formData.upcomingEvents?.join(', ') || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  upcomingEvents: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating 30-Day Calendar...
              </>
            ) : (
              <>
                <Calendar className="mr-2 h-4 w-4" />
                Generate 30-Day Calendar
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {ideas.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Your 30-Day Content Calendar</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleExportCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ideas.map((idea) => (
                <div
                  key={idea.dayNumber}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                >
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => setExpandedIdea(expandedIdea === idea.dayNumber ? null : idea.dayNumber)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded">
                          Day {idea.dayNumber}
                        </span>
                        <span className="text-xs text-muted-foreground">{idea.contentType}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            idea.engagementPrediction === 'High'
                              ? 'bg-green-100 text-green-700'
                              : idea.engagementPrediction === 'Medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {idea.engagementPrediction}
                        </span>
                      </div>
                      <h4 className="font-medium">{idea.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{idea.hookLine}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCopyIdea(idea)
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      {expandedIdea === idea.dayNumber ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </div>

                  {expandedIdea === idea.dayNumber && (
                    <div className="mt-4 pt-4 border-t space-y-3">
                      <div>
                        <span className="text-sm font-medium">Platforms: </span>
                        <span className="text-sm text-muted-foreground">
                          {idea.platformRecommendation.join(', ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Content Pillar: </span>
                        <span className="text-sm text-muted-foreground">{idea.contentPillar}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Key Points:</span>
                        <ul className="list-disc list-inside mt-1">
                          {idea.keyPoints.map((point, i) => (
                            <li key={i} className="text-sm text-muted-foreground">
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Call-to-Action: </span>
                        <span className="text-sm text-muted-foreground">{idea.callToAction}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Best Posting Time: </span>
                        <span className="text-sm text-muted-foreground">{idea.bestPostingTime}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
