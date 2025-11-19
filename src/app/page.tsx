'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TopicGenerator } from '@/components/features/TopicGenerator'
import { CaptionWriter } from '@/components/features/CaptionWriter'
import { HashtagSuggestions } from '@/components/features/HashtagSuggestions'
import { ContentRepurposer } from '@/components/features/ContentRepurposer'
import {
  Calendar,
  MessageSquare,
  Hash,
  RefreshCw,
  Sparkles
} from 'lucide-react'

export default function Home() {
  const [activeTab, setActiveTab] = useState('topics')

  return (
    <main className="container mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">AI Content Generation Engine</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Generate engaging social media content with AI-powered tools
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="topics" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Topic Generator</span>
            <span className="sm:hidden">Topics</span>
          </TabsTrigger>
          <TabsTrigger value="captions" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Caption Writer</span>
            <span className="sm:hidden">Captions</span>
          </TabsTrigger>
          <TabsTrigger value="hashtags" className="flex items-center gap-2">
            <Hash className="h-4 w-4" />
            <span className="hidden sm:inline">Hashtags</span>
            <span className="sm:hidden">Tags</span>
          </TabsTrigger>
          <TabsTrigger value="repurpose" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Repurposer</span>
            <span className="sm:hidden">Repurpose</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="topics">
          <TopicGenerator />
        </TabsContent>

        <TabsContent value="captions">
          <CaptionWriter />
        </TabsContent>

        <TabsContent value="hashtags">
          <HashtagSuggestions />
        </TabsContent>

        <TabsContent value="repurpose">
          <ContentRepurposer />
        </TabsContent>
      </Tabs>
    </main>
  )
}
