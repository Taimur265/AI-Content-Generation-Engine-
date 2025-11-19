'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { CaptionWriterInput, GeneratedCaption } from '@/types'
import { Loader2, MessageSquare, Copy, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import { copyToClipboard } from '@/lib/utils'

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'Twitter/X' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'threads', label: 'Threads' },
]

const CTA_TYPES = [
  { value: 'engagement', label: 'Engagement (Like, Comment, Share)' },
  { value: 'save', label: 'Save/Bookmark' },
  { value: 'click', label: 'Click Link' },
  { value: 'dm', label: 'DM for More' },
  { value: 'tag', label: 'Tag a Friend' },
  { value: 'visit', label: 'Visit Website' },
  { value: 'buy', label: 'Buy Now' },
]

export function CaptionWriter() {
  const [loading, setLoading] = useState(false)
  const [captions, setCaptions] = useState<GeneratedCaption[]>([])
  const [expandedCaption, setExpandedCaption] = useState<string | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<CaptionWriterInput>({
    contentTopic: '',
    platforms: [],
    keyMessage: '',
    tone: 'professional',
    includeEmoji: 'moderate',
    ctaType: '',
    brandVoiceNotes: '',
    hashtagPreference: 'standard',
  })

  const handlePlatformToggle = (platformId: string) => {
    setFormData((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(platformId)
        ? prev.platforms.filter((p) => p !== platformId)
        : [...prev.platforms, platformId],
    }))
  }

  const handleGenerate = async () => {
    if (!formData.contentTopic || formData.platforms.length === 0) {
      toast({
        title: 'Missing Information',
        description: 'Please provide a content topic and select at least one platform.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate/captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate captions')
      }

      const data = await response.json()
      setCaptions(data.captions)
      toast({
        title: 'Captions Generated',
        description: `Successfully generated ${data.captions.length} captions!`,
      })
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to generate captions. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCaption = async (caption: GeneratedCaption) => {
    const text = `${caption.caption}\n\n${caption.hashtags.map(h => `#${h}`).join(' ')}`
    await copyToClipboard(text)
    toast({ title: 'Copied to clipboard' })
  }

  const handleCopyHashtags = async (hashtags: string[]) => {
    const text = hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' ')
    await copyToClipboard(text)
    toast({ title: 'Hashtags copied to clipboard' })
  }

  const ScoreBar = ({ score, label }: { score: number; label: string }) => (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-24">{label}</span>
      <div className="flex-1 bg-muted rounded-full h-2">
        <div
          className="bg-primary rounded-full h-2 transition-all"
          style={{ width: `${score * 10}%` }}
        />
      </div>
      <span className="text-xs font-medium w-6">{score}</span>
    </div>
  )

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Caption Writer
          </CardTitle>
          <CardDescription>
            Generate platform-optimized captions with appropriate tone, length, and calls-to-action
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="topic">Content Topic/Idea *</Label>
            <Textarea
              id="topic"
              placeholder="e.g., 5 tips for first-time home buyers in Pakistan"
              value={formData.contentTopic}
              onChange={(e) => setFormData((prev) => ({ ...prev, contentTopic: e.target.value }))}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Platforms * (Select at least one)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PLATFORMS.map((platform) => (
                <div key={platform.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={platform.id}
                    checked={formData.platforms.includes(platform.id)}
                    onCheckedChange={() => handlePlatformToggle(platform.id)}
                  />
                  <Label htmlFor={platform.id} className="text-sm font-normal cursor-pointer">
                    {platform.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tone">Tone</Label>
              <Select
                value={formData.tone}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, tone: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="inspirational">Inspirational</SelectItem>
                  <SelectItem value="humorous">Humorous</SelectItem>
                  <SelectItem value="educational">Educational</SelectItem>
                  <SelectItem value="promotional">Promotional</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emoji">Include Emoji</Label>
              <Select
                value={formData.includeEmoji}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, includeEmoji: value as 'yes' | 'no' | 'moderate' }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select emoji usage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes (Plenty)</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cta">Call-to-Action Type</Label>
              <Select
                value={formData.ctaType}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, ctaType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select CTA type" />
                </SelectTrigger>
                <SelectContent>
                  {CTA_TYPES.map((cta) => (
                    <SelectItem key={cta.value} value={cta.value}>
                      {cta.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hashtags">Hashtag Preference</Label>
              <Select
                value={formData.hashtagPreference}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, hashtagPreference: value as CaptionWriterInput['hashtagPreference'] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select hashtag count" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="few">Few (3-5)</SelectItem>
                  <SelectItem value="standard">Standard (10-15)</SelectItem>
                  <SelectItem value="maximum">Maximum (25-30)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="keyMessage">Key Message (Optional)</Label>
            <Textarea
              id="keyMessage"
              placeholder="The main point you want to communicate"
              value={formData.keyMessage}
              onChange={(e) => setFormData((prev) => ({ ...prev, keyMessage: e.target.value }))}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="brandVoice">Brand Voice Notes (Optional)</Label>
            <Textarea
              id="brandVoice"
              placeholder="Specific phrases, words to include or avoid"
              value={formData.brandVoiceNotes}
              onChange={(e) => setFormData((prev) => ({ ...prev, brandVoiceNotes: e.target.value }))}
              rows={2}
            />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Captions...
              </>
            ) : (
              <>
                <MessageSquare className="mr-2 h-4 w-4" />
                Generate Captions
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {captions.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated Captions</CardTitle>
              <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {captions.map((caption) => (
                <div
                  key={caption.platform}
                  className="border rounded-lg p-4"
                >
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => setExpandedCaption(expandedCaption === caption.platform ? null : caption.platform)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium bg-primary/10 text-primary px-2 py-0.5 rounded capitalize">
                          {caption.platform}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {caption.characterCount} characters
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">
                        {caption.caption.slice(0, 200)}
                        {caption.caption.length > 200 && '...'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCopyCaption(caption)
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      {expandedCaption === caption.platform ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </div>

                  {expandedCaption === caption.platform && (
                    <div className="mt-4 pt-4 border-t space-y-4">
                      <div>
                        <span className="text-sm font-medium">Full Caption:</span>
                        <p className="text-sm whitespace-pre-wrap mt-1 p-3 bg-muted rounded">
                          {caption.caption}
                        </p>
                      </div>

                      {caption.hashtags && caption.hashtags.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">Hashtags:</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopyHashtags(caption.hashtags)}
                            >
                              <Copy className="mr-1 h-3 w-3" />
                              Copy
                            </Button>
                          </div>
                          <p className="text-sm text-primary">
                            {caption.hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' ')}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <span className="text-sm font-medium">Caption Scores:</span>
                        <div className="space-y-1">
                          {caption.hookStrength && <ScoreBar score={caption.hookStrength} label="Hook" />}
                          {caption.readability && <ScoreBar score={caption.readability} label="Readability" />}
                          {caption.ctaClarity && <ScoreBar score={caption.ctaClarity} label="CTA Clarity" />}
                          {caption.engagementPotential && <ScoreBar score={caption.engagementPotential} label="Engagement" />}
                        </div>
                      </div>

                      {caption.threadVersion && caption.threadVersion.length > 0 && (
                        <div>
                          <span className="text-sm font-medium">Thread Version:</span>
                          <div className="mt-2 space-y-2">
                            {caption.threadVersion.map((tweet, i) => (
                              <div key={i} className="p-3 bg-muted rounded text-sm">
                                <span className="text-xs text-muted-foreground">Tweet {i + 1}:</span>
                                <p className="mt-1">{tweet}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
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
