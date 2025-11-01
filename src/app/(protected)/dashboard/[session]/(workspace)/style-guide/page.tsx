import MoodBoard from '@/components/style/moodeboard'
import ThemeContent from '@/components/style/theme'
import StyleGuideTypography from '@/components/style/typography'
import { TabsContent } from '@/components/ui/tabs'
import { MoodBoardImagesQuery, StyleGuideQuery } from '@/convex/query.config'
import { MoodboardImage } from '@/hooks/use-styles'
import { StyleGuide } from '@/redux/api/style-guide'
import { Palette } from 'lucide-react'
import React from 'react'

type Props = {
  searchParams : Promise<{project: string}>
}

const Page = async (props: Props) => {

  const projectId = (await props.searchParams).project
  const existingSytleGuide = await StyleGuideQuery(projectId)
  const guide = existingSytleGuide.styleGuide ?._valueJSON as unknown as StyleGuide
  const colorGuide = guide?.colorSection || []
  const typographyGuide = guide?.typographySection || []
  const existingMoodboardImages = await MoodBoardImagesQuery(projectId)
  const guideImages = existingMoodboardImages.images._valueJSON as unknown as MoodboardImage[]


  return (
    <div>
      <TabsContent value='colours'
      className='space-y-8'>

    {
      !colorGuide.length ? (
        <div className="space-y-8">
          <div className="text-center py-20">
            <div className="w-16 h-16 mx-auto mb-4 rounded-lg lg-muted flex items-center justify-center">
              <Palette className='w-8 h-8 text-muted-foreground' />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              No colors generated yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Upload images to your mood board and generate an AI-powered style guide with colors and typography.
            </p>
          </div>
        </div>
      ) : (
        <ThemeContent colorGuide={colorGuide} />
      )
    }

      </TabsContent>

      <TabsContent value='typography'>
        <StyleGuideTypography  typographyGuide={typographyGuide}/>
      </TabsContent>

      <TabsContent value='moodboard'>
        <MoodBoard  guideImages={guideImages}/>
      </TabsContent>
    </div>
  )
}

export default Page