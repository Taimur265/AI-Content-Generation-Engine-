import { NextRequest, NextResponse } from 'next/server'
import { generateContent } from '@/lib/anthropic'
import { RepurposerInput, RepurposedContent } from '@/types'

const SYSTEM_PROMPT = `You are an expert content repurposing strategist. Your task is to transform long-form content (blog posts, videos, podcasts) into multiple social media posts optimized for different platforms.

From one piece of content, generate various post types:
1. Main Announcement Post - "New content" with key value proposition
2. Key Takeaways Carousel - 5-7 slides summarizing main points
3. Individual Tip Posts - Each major point as standalone post (3-5)
4. Quote Graphics - Pull 2-3 quotable sentences
5. Question/Poll Post - Engage audience on the topic
6. Statistic Post - Highlight any data points
7. Story Sequence - 3-5 stories teasing content
8. Thread - Twitter thread breaking down the content
9. Behind-the-Scenes - "Why I created this" personal angle
10. Reminder/Recap Post - For later in the week/month

For each post include:
- postNumber (sequential)
- postType (the type from above)
- platforms (array of platforms this post works for)
- publishDay (day number in the schedule)
- caption (full caption text)
- imageDescription (what image to use, if applicable)
- slideContents (array of slide contents for carousels)

Analyze the source content to:
- Extract key points and quotable moments
- Identify statistics and data
- Understand the main narrative and tone
- Create engaging hooks for each post

Return your response as a valid JSON object with this structure:
{
  "sourceTitle": "Extracted or generated title",
  "totalPosts": number,
  "posts": [
    {
      "postNumber": 1,
      "postType": "Main Announcement",
      "platforms": ["instagram", "linkedin", "facebook"],
      "publishDay": 1,
      "caption": "Full caption text",
      "imageDescription": "Description of suggested image",
      "slideContents": null or ["Slide 1", "Slide 2", ...]
    },
    ...
  ],
  "schedule": [
    {
      "week": 1,
      "days": [
        { "day": 1, "posts": [1] },
        { "day": 2, "posts": [2, 3] },
        ...
      ]
    }
  ]
}`

export async function POST(request: NextRequest) {
  try {
    const body: RepurposerInput = await request.json()

    const { sourceContent, sourceType, targetPlatforms, numberOfPosts, contentTypes, timeSpread, linkToInclude } = body

    if (!sourceContent || !sourceType || !targetPlatforms || targetPlatforms.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: sourceContent, sourceType, and targetPlatforms are required' },
        { status: 400 }
      )
    }

    const userPrompt = `Repurpose the following ${sourceType} content into ${numberOfPosts || 10} social media posts:

SOURCE CONTENT:
${sourceContent}

Target Platforms: ${targetPlatforms.join(', ')}
Number of Posts: ${numberOfPosts || 10}
${contentTypes && contentTypes.length > 0 ? `Content Types to Include: ${contentTypes.join(', ')}` : 'Include a variety of content types'}
Time Spread: ${timeSpread || '2_weeks'}
${linkToInclude ? `Link to Include: ${linkToInclude}` : ''}

Generate the specified number of diverse, engaging posts that extract the most valuable and shareable elements from this content. Each post should be complete and ready to publish.

Return ONLY a valid JSON object with the structure specified, no additional text.`

    const response = await generateContent(SYSTEM_PROMPT, userPrompt, 8192)

    // Parse the JSON response
    let repurposedContent: RepurposedContent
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

      repurposedContent = JSON.parse(cleanResponse)
    } catch {
      console.error('Failed to parse AI response:', response)
      return NextResponse.json(
        { error: 'Failed to parse repurposed content from AI response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ content: repurposedContent })
  } catch (error) {
    console.error('Error repurposing content:', error)
    return NextResponse.json(
      { error: 'Failed to repurpose content' },
      { status: 500 }
    )
  }
}
