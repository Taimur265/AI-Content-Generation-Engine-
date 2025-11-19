import { NextRequest, NextResponse } from 'next/server'
import { generateContent } from '@/lib/anthropic'
import { HashtagInput, HashtagSuggestions } from '@/types'

const SYSTEM_PROMPT = `You are an expert social media strategist specializing in hashtag optimization. Generate strategic hashtags that maximize reach and engagement based on the content, platform, and goals.

Categorize hashtags by volume:
1. HIGH VOLUME (1M+ posts) - Maximum exposure, high competition
2. MEDIUM VOLUME (100K-1M posts) - Good reach, moderate competition
3. LOW VOLUME (10K-100K posts) - Niche communities, high engagement
4. MICRO (Under 10K posts) - Very targeted, community-building
5. TRENDING - Currently viral or seasonal
6. LOCATION - Geographic targeting (if applicable)

Provide three optimized sets:
1. Maximum Reach - Trending and high-volume tags
2. Niche Engagement - Lower volume, targeted community tags
3. Recommended Mix - Balanced combination for best performance

Platform-specific guidelines:
- Instagram: Up to 30 hashtags, recommend 15-20 for optimal reach
- LinkedIn: 3-5 maximum, professional and industry-focused
- Twitter: 2-3 maximum, integrate naturally or use trending
- TikTok: 4-6, focus on trending + niche
- Facebook: 1-2 maximum, community-focused

Always use CamelCase for multi-word hashtags (e.g., #FirstTimeHomeBuyer not #firsttimehomebuyer) for accessibility.

Return your response as a valid JSON object with this structure:
{
  "categories": [
    { "name": "HIGH VOLUME", "hashtags": ["Tag1", "Tag2"], "volume": "1M+" },
    ...
  ],
  "optimizedSets": [
    { "name": "Maximum Reach", "hashtags": [...] },
    { "name": "Niche Engagement", "hashtags": [...] },
    { "name": "Recommended Mix", "hashtags": [...] }
  ],
  "platformNotes": "Platform-specific usage tips",
  "accessibilityReminder": "CamelCase reminder"
}`

export async function POST(request: NextRequest) {
  try {
    const body: HashtagInput = await request.json()

    const { content, platform, strategy, location, industry, brandedHashtags, hashtagsToAvoid } = body

    if (!content || !platform) {
      return NextResponse.json(
        { error: 'Missing required fields: content and platform are required' },
        { status: 400 }
      )
    }

    const userPrompt = `Generate strategic hashtags for the following:

Content/Caption: ${content}
Platform: ${platform}
Strategy: ${strategy || 'balanced'}
${location ? `Location: ${location}` : ''}
${industry ? `Industry: ${industry}` : ''}
${brandedHashtags && brandedHashtags.length > 0 ? `Branded Hashtags to Include: ${brandedHashtags.join(', ')}` : ''}
${hashtagsToAvoid && hashtagsToAvoid.length > 0 ? `Hashtags to Avoid: ${hashtagsToAvoid.join(', ')}` : ''}

Generate comprehensive hashtag suggestions organized by category, plus three optimized sets.
Return ONLY a valid JSON object, no additional text.`

    const response = await generateContent(SYSTEM_PROMPT, userPrompt, 4096)

    // Parse the JSON response
    let suggestions: HashtagSuggestions
    try {
      let cleanResponse = response.trim()
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.slice(7)
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.slice(3)
      }
      if (cleanResponse.endsWith('```')) {
        cleanResponse = cleanResponse.slice(0, -3)
      }
      cleanResponse = cleanResponse.trim()

      suggestions = JSON.parse(cleanResponse)
    } catch {
      console.error('Failed to parse AI response:', response)
      return NextResponse.json(
        { error: 'Failed to parse hashtags from AI response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error('Error generating hashtags:', error)
    return NextResponse.json(
      { error: 'Failed to generate hashtags' },
      { status: 500 }
    )
  }
}
