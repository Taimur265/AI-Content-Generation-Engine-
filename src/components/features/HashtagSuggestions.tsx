'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { HashtagInput, HashtagSuggestions as HashtagSuggestionsType } from '@/types'
import { Loader2, Hash, Copy, RefreshCw } from 'lucide-react'
import { copyToClipboard } from '@/lib/utils'

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter/X' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'facebook', label: 'Facebook' },
]

const STRATEGIES = [
  { value: 'maximum_reach', label: 'Maximum Reach (trending, high-volume)' },
  { value: 'balanced', label: 'Balanced (mix of popular and niche)' },
  { value: 'niche_focused', label: 'Niche Focused (smaller, targeted communities)' },
  { value: 'local', label: 'Local (location-based)' },
]

export function HashtagSuggestions() {
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<HashtagSuggestionsType | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<HashtagInput>({
    content: '',
    platform: 'instagram',
    strategy: 'balanced',
    location: '',
    industry: '',
    brandedHashtags: [],
    hashtagsToAvoid: [],
  })

  const handleGenerate = async () => {
    if (!formData.content) {
      toast({
        title: 'Missing Information',
        description: 'Please provide content or a caption.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate/hashtags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate hashtags')
      }

      const data = await response.json()
      setSuggestions(data.suggestions)
      toast({
        title: 'Hashtags Generated',
        description: 'Successfully generated hashtag suggestions!',
      })
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to generate hashtags. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopyHashtags = async (hashtags: string[]) => {
    const text = hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' ')
    await copyToClipboard(text)
    toast({ title: 'Copied to clipboard' })
  }

  const handleCopyAllFromCategory = async (categoryName: string) => {
    const category = suggestions?.categories.find(c => c.name === categoryName)
    if (category) {
      await handleCopyHashtags(category.hashtags)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Hashtag Suggestions
          </CardTitle>
          <CardDescription>
            Generate relevant, strategic hashtags optimized for reach and engagement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="content">Content/Caption *</Label>
            <Textarea
              id="content"
              placeholder="Paste your caption or describe your content"
              value={formData.content}
              onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="platform">Platform *</Label>
              <Select
                value={formData.platform}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, platform: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((platform) => (
                    <SelectItem key={platform.value} value={platform.value}>
                      {platform.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="strategy">Strategy</Label>
              <Select
                value={formData.strategy}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, strategy: value as HashtagInput['strategy'] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select strategy" />
                </SelectTrigger>
                <SelectContent>
                  {STRATEGIES.map((strategy) => (
                    <SelectItem key={strategy.value} value={strategy.value}>
                      {strategy.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location (Optional)</Label>
              <Input
                id="location"
                placeholder="e.g., Karachi, Pakistan"
                value={formData.location}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry (Optional)</Label>
              <Input
                id="industry"
                placeholder="e.g., Real Estate"
                value={formData.industry}
                onChange={(e) => setFormData((prev) => ({ ...prev, industry: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="branded">Branded Hashtags (Optional)</Label>
            <Input
              id="branded"
              placeholder="Your branded hashtags to always include (comma-separated)"
              value={formData.brandedHashtags?.join(', ') || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  brandedHashtags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="avoid">Hashtags to Avoid (Optional)</Label>
            <Input
              id="avoid"
              placeholder="Hashtags to exclude (comma-separated)"
              value={formData.hashtagsToAvoid?.join(', ') || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  hashtagsToAvoid: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Hashtags...
              </>
            ) : (
              <>
                <Hash className="mr-2 h-4 w-4" />
                Generate Hashtags
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {suggestions && (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Optimized Hashtag Sets</CardTitle>
                <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suggestions.optimizedSets.map((set) => (
                  <div key={set.name} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{set.name}</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyHashtags(set.hashtags)}
                      >
                        <Copy className="mr-1 h-3 w-3" />
                        Copy
                      </Button>
                    </div>
                    <p className="text-sm text-primary break-words">
                      {set.hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' ')}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {set.hashtags.length} hashtags
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hashtags by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suggestions.categories.map((category) => (
                  <div key={category.name} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{category.name}</h4>
                        {category.volume && (
                          <span className="text-xs text-muted-foreground">{category.volume}</span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyAllFromCategory(category.name)}
                      >
                        <Copy className="mr-1 h-3 w-3" />
                        Copy
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {category.hashtags.map((hashtag) => (
                        <span
                          key={hashtag}
                          className="text-sm bg-primary/10 text-primary px-2 py-1 rounded cursor-pointer hover:bg-primary/20"
                          onClick={() => handleCopyHashtags([hashtag])}
                        >
                          #{hashtag.replace(/^#/, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{suggestions.platformNotes}</p>
              <div className="mt-4 p-3 bg-muted rounded">
                <p className="text-sm font-medium">Accessibility Reminder:</p>
                <p className="text-sm text-muted-foreground">{suggestions.accessibilityReminder}</p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
