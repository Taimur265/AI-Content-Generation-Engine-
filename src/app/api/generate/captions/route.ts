import { NextRequest, NextResponse } from 'next/server'
import { generateContent } from '@/lib/anthropic'
import { CaptionWriterInput, GeneratedCaption } from '@/types'

const SYSTEM_PROMPT = `You are an expert social media copywriter who creates platform-optimized captions. Generate engaging captions tailored to each platform's unique requirements and best practices.

Platform-specific guidelines:

Instagram:
- Length: 150-300 characters optimal for feed, 125 for Reels
- Format: Hook in first line, line breaks, emojis welcome
- End with: CTA + hashtags
- Tone: Conversational, visual-focused, community-oriented

LinkedIn:
- Length: 1,300-1,500 characters optimal
- Format: Strong hook, professional tone, "I" statements, data/insights
- End with: Thought-provoking question or clear CTA
- Tone: Professional but personable, storytelling, value-driven
- Hashtags: 3-5 at end maximum

Twitter/X:
- Length: 280 characters maximum
- Format: Punchy, direct, no fluff
- Tone: Witty, conversational, newsy
- Can provide thread version

Facebook:
- Length: 40-80 characters optimal for engagement
- Format: Conversational, question-based
- Tone: Friendly, community-focused, shareable
- Hashtags: 1-2 max

TikTok:
- Length: 150 characters maximum
- Format: Hook-driven, trend-aware
- Tone: Casual, authentic, fun

Threads:
- Length: 500 characters
- Format: Conversational, authentic
- Tone: Casual, community-focused

For each caption, also provide:
- Character count
- Suggested hashtags (in an array)
- Scores (1-10) for: hookStrength, readability, ctaClarity, engagementPotential
- For Twitter, include a thread version if content warrants it

Return your response as a valid JSON array of objects with these keys:
platform, caption, characterCount, hashtags (array), hookStrength, readability, ctaClarity, engagementPotential, threadVersion (optional array for Twitter)`

export async function POST(request: NextRequest) {
  try {
    const body: CaptionWriterInput = await request.json()

    const { contentTopic, platforms, keyMessage, tone, includeEmoji, ctaType, brandVoiceNotes, hashtagPreference } = body

    if (!contentTopic || !platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: contentTopic and platforms are required' },
        { status: 400 }
      )
    }

    const userPrompt = `Generate optimized captions for the following content across these platforms: ${platforms.join(', ')}

Content Topic: ${contentTopic}
${keyMessage ? `Key Message: ${keyMessage}` : ''}
${tone ? `Tone: ${tone}` : 'Tone: Professional but approachable'}
Emoji Usage: ${includeEmoji || 'moderate'}
${ctaType ? `Call-to-Action Type: ${ctaType}` : ''}
${brandVoiceNotes ? `Brand Voice Notes: ${brandVoiceNotes}` : ''}
Hashtag Preference: ${hashtagPreference || 'standard'} (none=0, few=3-5, standard=10-15, maximum=25-30)

Generate a caption for each platform specified. Return ONLY a valid JSON array, no additional text.`

    const response = await generateContent(SYSTEM_PROMPT, userPrompt, 4096)

    // Parse the JSON response
    let captions: GeneratedCaption[]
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

      captions = JSON.parse(cleanResponse)
    } catch {
      console.error('Failed to parse AI response:', response)
      return NextResponse.json(
        { error: 'Failed to parse captions from AI response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ captions })
  } catch (error) {
    console.error('Error generating captions:', error)
    return NextResponse.json(
      { error: 'Failed to generate captions' },
      { status: 500 }
    )
  }
}
