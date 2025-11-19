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
import { RepurposerInput, RepurposedContent } from '@/types'
import { Loader2, RefreshCw, Copy, Download, ChevronDown, ChevronUp } from 'lucide-react'
import { copyToClipboard, downloadAsFile, generateCSV } from '@/lib/utils'

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'Twitter/X' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'tiktok', label: 'TikTok' },
]

const SOURCE_TYPES = [
  { value: 'blog', label: 'Blog Post' },
  { value: 'video', label: 'Video Transcript' },
  { value: 'podcast', label: 'Podcast Notes' },
  { value: 'whitepaper', label: 'Whitepaper' },
  { value: 'case_study', label: 'Case Study' },
  { value: 'newsletter', label: 'Newsletter' },
]

const CONTENT_TYPES = [
  { id: 'announcement', label: 'Main Announcement' },
  { id: 'carousel', label: 'Carousel Breakdown' },
  { id: 'tip', label: 'Individual Tip Posts' },
  { id: 'quote', label: 'Quote Graphics' },
  { id: 'poll', label: 'Question/Poll' },
  { id: 'statistic', label: 'Statistic Highlight' },
  { id: 'story', label: 'Story Sequence' },
  { id: 'thread', label: 'Twitter Thread' },
  { id: 'bts', label: 'Behind-the-Scenes' },
  { id: 'reminder', label: 'Reminder/Recap' },
]

export function ContentRepurposer() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<RepurposedContent | null>(null)
  const [expandedPost, setExpandedPost] = useState<number | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<RepurposerInput>({
    sourceContent: '',
    sourceType: 'blog',
    targetPlatforms: ['instagram', 'linkedin'],
    numberOfPosts: 10,
    contentTypes: [],
    timeSpread: '2_weeks',
    linkToInclude: '',
  })

  const handlePlatformToggle = (platformId: string) => {
    setFormData((prev) => ({
      ...prev,
      targetPlatforms: prev.targetPlatforms.includes(platformId)
        ? prev.targetPlatforms.filter((p) => p !== platformId)
        : [...prev.targetPlatforms, platformId],
    }))
  }

  const handleContentTypeToggle = (typeId: string) => {
    setFormData((prev) => ({
      ...prev,
      contentTypes: prev.contentTypes?.includes(typeId)
        ? prev.contentTypes.filter((t) => t !== typeId)
        : [...(prev.contentTypes || []), typeId],
    }))
  }

  const handleGenerate = async () => {
    if (!formData.sourceContent || formData.targetPlatforms.length === 0) {
      toast({
        title: 'Missing Information',
        description: 'Please provide source content and select at least one platform.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate/repurpose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to repurpose content')
      }

      const data = await response.json()
      setResult(data.content)
      toast({
        title: 'Content Repurposed',
        description: `Successfully generated ${data.content.totalPosts} posts!`,
      })
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to repurpose content. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPost = async (post: RepurposedContent['posts'][0]) => {
    let text = post.caption
    if (post.slideContents) {
      text += '\n\nSlide Contents:\n' + post.slideContents.join('\n---\n')
    }
    await copyToClipboard(text)
    toast({ title: 'Copied to clipboard' })
  }

  const handleExportCSV = () => {
    if (!result) return
    const csvData = result.posts.map((post) => ({
      'Post Number': post.postNumber,
      Type: post.postType,
      Platforms: post.platforms.join(', '),
      'Publish Day': post.publishDay,
      Caption: post.caption,
      'Image Description': post.imageDescription || '',
      'Slide Contents': post.slideContents?.join(' | ') || '',
    }))
    const csv = generateCSV(csvData)
    downloadAsFile(csv, 'repurposed-content.csv', 'text/csv')
    toast({ title: 'Exported to CSV' })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Content Repurposer
          </CardTitle>
          <CardDescription>
            Transform long-form content into multiple social media posts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="content">Source Content *</Label>
            <Textarea
              id="content"
              placeholder="Paste your blog post, video transcript, or podcast notes here..."
              value={formData.sourceContent}
              onChange={(e) => setFormData((prev) => ({ ...prev, sourceContent: e.target.value }))}
              rows={8}
            />
            <p className="text-xs text-muted-foreground">
              {formData.sourceContent.length} characters | ~{Math.ceil(formData.sourceContent.split(/\s+/).length)} words
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sourceType">Source Type *</Label>
              <Select
                value={formData.sourceType}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, sourceType: value as RepurposerInput['sourceType'] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select source type" />
                </SelectTrigger>
                <SelectContent>
                  {SOURCE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfPosts">Number of Posts</Label>
              <Select
                value={formData.numberOfPosts?.toString()}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, numberOfPosts: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select number" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 posts</SelectItem>
                  <SelectItem value="10">10 posts</SelectItem>
                  <SelectItem value="15">15 posts</SelectItem>
                  <SelectItem value="20">20 posts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Target Platforms * (Select at least one)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PLATFORMS.map((platform) => (
                <div key={platform.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`platform-${platform.id}`}
                    checked={formData.targetPlatforms.includes(platform.id)}
                    onCheckedChange={() => handlePlatformToggle(platform.id)}
                  />
                  <Label htmlFor={`platform-${platform.id}`} className="text-sm font-normal cursor-pointer">
                    {platform.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Content Types to Include (Optional)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CONTENT_TYPES.map((type) => (
                <div key={type.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type.id}`}
                    checked={formData.contentTypes?.includes(type.id)}
                    onCheckedChange={() => handleContentTypeToggle(type.id)}
                  />
                  <Label htmlFor={`type-${type.id}`} className="text-sm font-normal cursor-pointer">
                    {type.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeSpread">Time Spread</Label>
              <Select
                value={formData.timeSpread}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, timeSpread: value as RepurposerInput['timeSpread'] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time spread" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1_week">1 Week</SelectItem>
                  <SelectItem value="2_weeks">2 Weeks</SelectItem>
                  <SelectItem value="1_month">1 Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="link">Link to Include (Optional)</Label>
              <Input
                id="link"
                placeholder="URL to original content"
                value={formData.linkToInclude}
                onChange={(e) => setFormData((prev) => ({ ...prev, linkToInclude: e.target.value }))}
              />
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Repurposing Content...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Repurpose Content
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{result.sourceTitle}</CardTitle>
                  <CardDescription>
                    {result.totalPosts} posts generated
                  </CardDescription>
                </div>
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
                {result.posts.map((post) => (
                  <div
                    key={post.postNumber}
                    className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div
                      className="flex items-start justify-between cursor-pointer"
                      onClick={() => setExpandedPost(expandedPost === post.postNumber ? null : post.postNumber)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded">
                            Post {post.postNumber}
                          </span>
                          <span className="text-xs bg-secondary px-2 py-0.5 rounded">
                            Day {post.publishDay}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {post.postType}
                          </span>
                        </div>
                        <p className="text-sm mt-2">
                          {post.caption.slice(0, 150)}
                          {post.caption.length > 150 && '...'}
                        </p>
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {post.platforms.map((platform) => (
                            <span
                              key={platform}
                              className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded capitalize"
                            >
                              {platform}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCopyPost(post)
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        {expandedPost === post.postNumber ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </div>

                    {expandedPost === post.postNumber && (
                      <div className="mt-4 pt-4 border-t space-y-4">
                        <div>
                          <span className="text-sm font-medium">Full Caption:</span>
                          <p className="text-sm whitespace-pre-wrap mt-1 p-3 bg-muted rounded">
                            {post.caption}
                          </p>
                        </div>

                        {post.imageDescription && (
                          <div>
                            <span className="text-sm font-medium">Image Suggestion:</span>
                            <p className="text-sm text-muted-foreground mt-1">
                              {post.imageDescription}
                            </p>
                          </div>
                        )}

                        {post.slideContents && post.slideContents.length > 0 && (
                          <div>
                            <span className="text-sm font-medium">Slide Contents:</span>
                            <div className="mt-2 space-y-2">
                              {post.slideContents.map((slide, i) => (
                                <div key={i} className="p-3 bg-muted rounded text-sm">
                                  <span className="text-xs text-muted-foreground font-medium">
                                    Slide {i + 1}:
                                  </span>
                                  <p className="mt-1 whitespace-pre-wrap">{slide}</p>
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

          {result.schedule && result.schedule.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Posting Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {result.schedule.map((week) => (
                    <div key={week.week}>
                      <h4 className="font-medium mb-2">Week {week.week}</h4>
                      <div className="grid grid-cols-7 gap-2">
                        {week.days.map((day) => (
                          <div
                            key={day.day}
                            className="p-2 border rounded text-center"
                          >
                            <span className="text-xs text-muted-foreground">Day {day.day}</span>
                            <div className="mt-1">
                              {day.posts.map((postNum) => (
                                <span
                                  key={postNum}
                                  className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded mr-1"
                                >
                                  {postNum}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
