import { NextRequest, NextResponse } from 'next/server'
import { generateContent } from '@/lib/anthropic'
import { TopicGeneratorInput, ContentIdea } from '@/types'

const SYSTEM_PROMPT = `You are an expert social media content strategist specializing in creating engaging content calendars. Your task is to generate 30 unique, engaging content ideas based on the user's industry, target audience, and content goals.

Follow these content mix guidelines:
- 60% Value Content (tips, tutorials, how-tos, educational)
- 20% Engagement Content (questions, polls, opinions, trends)
- 10% Promotional Content (products, services, offers)
- 10% Personal/Behind-the-scenes (team, process, culture)

Include a variety of content formats:
- Single image posts
- Carousel posts
- Video scripts (Reels/TikTok)
- Text-only posts
- Polls and questions
- Quote graphics

Integrate relevant dates:
- Universal holidays (New Year, Valentine's Day, Earth Day)
- Pakistan-specific dates (Eid ul-Fitr, Eid ul-Adha, Independence Day, Kashmir Day, Pakistan Day, Ramadan)
- Industry-specific dates
- Trending events

For each content idea, provide:
1. Day number (1-30)
2. Content title
3. Content type (format)
4. Platform recommendations
5. Content pillar
6. Hook/Opening line
7. Key points to cover (3-5 bullet points)
8. Call-to-action
9. Engagement prediction (Low/Medium/High)
10. Best posting time

Return your response as a valid JSON array of objects with these exact keys:
dayNumber, title, contentType, platformRecommendation (array), contentPillar, hookLine, keyPoints (array), callToAction, engagementPrediction, bestPostingTime`

export async function POST(request: NextRequest) {
  try {
    const body: TopicGeneratorInput = await request.json()

    const { industry, targetAudience, contentGoals, contentPillars, toneOfVoice, productsToPromote, upcomingEvents } = body

    if (!industry || !targetAudience || !contentGoals || contentGoals.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: industry, targetAudience, and contentGoals are required' },
        { status: 400 }
      )
    }

    const userPrompt = `Generate a 30-day content calendar for the following:

Industry/Niche: ${industry}
Target Audience: ${targetAudience}
Content Goals: ${contentGoals.join(', ')}
${contentPillars && contentPillars.length > 0 ? `Content Pillars: ${contentPillars.join(', ')}` : 'Content Pillars: Please suggest 4 appropriate pillars based on the industry'}
${toneOfVoice ? `Tone of Voice: ${toneOfVoice}` : 'Tone of Voice: Professional but approachable'}
${productsToPromote && productsToPromote.length > 0 ? `Products/Services to Promote: ${productsToPromote.join(', ')}` : ''}
${upcomingEvents && upcomingEvents.length > 0 ? `Upcoming Events to Highlight: ${upcomingEvents.join(', ')}` : ''}

Generate exactly 30 content ideas, one for each day. Return ONLY a valid JSON array, no additional text.`

    const response = await generateContent(SYSTEM_PROMPT, userPrompt, 8192)

    // Parse the JSON response
    let contentIdeas: ContentIdea[]
    try {
      // Clean up the response - remove markdown code blocks if present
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

      contentIdeas = JSON.parse(cleanResponse)
    } catch {
      console.error('Failed to parse AI response:', response)
      return NextResponse.json(
        { error: 'Failed to parse content ideas from AI response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ ideas: contentIdeas })
  } catch (error) {
    console.error('Error generating topics:', error)
    return NextResponse.json(
      { error: 'Failed to generate content ideas' },
      { status: 500 }
    )
  }
}
