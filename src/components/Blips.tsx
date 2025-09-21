import React, { useState, useEffect } from 'react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Heart, MessageCircle, Share, MoreVertical, Play } from 'lucide-react'
import { toast } from 'sonner@2.0.3'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface BlipsProps {
  user: any
  supabase: any
}

interface Blip {
  id: string
  user_id: string
  user_name: string
  user_avatar?: string
  college: string
  content: string
  video_url: string
  likes_count: number
  comments_count: number
  shares_count: number
  created_at: string
  liked_by_user: boolean
}

export function Blips({ user, supabase }: BlipsProps) {
  const [blips, setBlips] = useState<Blip[]>([])
  const [loading, setLoading] = useState(true)
  const [currentBlipIndex, setCurrentBlipIndex] = useState(0)

  useEffect(() => {
    fetchBlips()
  }, [])

  const fetchBlips = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/blips`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setBlips(data.blips || [])
      }
    } catch (error) {
      console.error('Error fetching blips:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLikeBlip = async (blipId: string) => {
    if (!user) {
      toast.error('Please log in to like blips')
      return
    }
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/blips/${blipId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ user_id: user.id })
      })

      if (response.ok) {
        setBlips(prev => prev.map(blip => 
          blip.id === blipId 
            ? { 
                ...blip, 
                liked_by_user: !blip.liked_by_user,
                likes_count: blip.liked_by_user ? blip.likes_count - 1 : blip.likes_count + 1
              }
            : blip
        ))
      }
    } catch (error) {
      console.error('Error liking blip:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
      </div>
    )
  }

  if (blips.length === 0) {
    return (
      <div className="text-center py-12">
        <Play className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
          No blips available
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Be the first to create a blip and share your college moments!
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Mobile-first vertical scroll design */}
      <div className="space-y-4">
        {blips.map((blip, index) => (
          <Card key={blip.id} className="relative overflow-hidden bg-black">
            <div className="aspect-[9/16] relative">
              {/* Video Background */}
              <video
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              >
                <source src={blip.video_url} type="video/mp4" />
                {/* Placeholder for videos that don't load */}
                <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Play className="w-16 h-16 text-white" />
                </div>
              </video>

              {/* Overlay Content */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent">
                {/* User Info - Top */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10 border-2 border-white">
                      <AvatarImage src={blip.user_avatar} />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {blip.user_name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-white font-semibold text-sm">{blip.user_name}</p>
                      <p className="text-white/80 text-xs">{blip.college}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-white">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>

                {/* Content - Bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white mb-4 text-sm">{blip.content}</p>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikeBlip(blip.id)}
                        className={`text-white hover:bg-white/20 ${blip.liked_by_user ? 'text-red-400' : ''}`}
                      >
                        <Heart className={`w-6 h-6 ${blip.liked_by_user ? 'fill-current' : ''}`} />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                        <MessageCircle className="w-6 h-6" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                        <Share className="w-6 h-6" />
                      </Button>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center space-x-4 mt-2 text-white/80 text-sm">
                    <span>{blip.likes_count} likes</span>
                    <span>{blip.comments_count} comments</span>
                    <span>{blip.shares_count} shares</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create Blip Button */}
      <div className="fixed bottom-20 right-4">
        <Button
          size="lg"
          className="rounded-full w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg"
          onClick={() => toast.info('Blip creation coming soon!')}
        >
          <Play className="w-6 h-6" />
        </Button>
      </div>
    </div>
  )
}