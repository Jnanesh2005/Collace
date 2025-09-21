import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { School, Users, Award, Calendar, MapPin, ExternalLink, Star } from 'lucide-react'
import { toast } from 'sonner@2.0.3'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface SocialProps {
  user: any
  supabase: any
}

interface Community {
  id: string
  name: string
  type: 'college' | 'club' | 'group'
  description: string
  avatar?: string
  cover_image?: string
  members_count: number
  verified: boolean
  location?: string
  website?: string
  following: boolean
  recent_activity: Activity[]
}

interface Activity {
  id: string
  type: 'post' | 'event' | 'announcement'
  title: string
  content: string
  author: string
  created_at: string
  likes_count: number
  comments_count: number
}

export function Social({ user, supabase }: SocialProps) {
  const [communities, setCommunities] = useState<Community[]>([])
  const [suggestedCommunities, setSuggestedCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('following')

  useEffect(() => {
    fetchSocialData()
  }, [])

  const fetchSocialData = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/social`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setCommunities(data.communities || [])
        setSuggestedCommunities(data.suggested || [])
      }
    } catch (error) {
      console.error('Error fetching social data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFollowCommunity = async (communityId: string) => {
    if (!user) {
      toast.error('Please log in to follow communities')
      return
    }
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/communities/${communityId}/follow`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ user_id: user.id })
      })

      if (response.ok) {
        // Update local state
        setCommunities(prev => prev.map(community => 
          community.id === communityId 
            ? { ...community, following: !community.following }
            : community
        ))
        setSuggestedCommunities(prev => prev.map(community => 
          community.id === communityId 
            ? { ...community, following: !community.following }
            : community
        ))
      }
    } catch (error) {
      console.error('Error following community:', error)
    }
  }

  const renderCommunityCard = (community: Community, showFollow = true) => {
    const getIcon = () => {
      switch (community.type) {
        case 'college':
          return <School className="w-5 h-5 text-green-600" />
        case 'club':
          return <Users className="w-5 h-5 text-purple-600" />
        case 'group':
          return <Users className="w-5 h-5 text-blue-600" />
        default:
          return <Users className="w-5 h-5" />
      }
    }

    return (
      <Card key={community.id} className="hover:shadow-md transition-shadow">
        {community.cover_image && (
          <div className="h-24 bg-gradient-to-r from-purple-500 to-pink-500 relative">
            <img
              src={community.cover_image}
              alt={`${community.name} cover`}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src={community.avatar} />
                <AvatarFallback>{community.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {community.name}
                  </h3>
                  {community.verified && (
                    <Badge variant="secondary" className="text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                  {getIcon()}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {community.type} • {community.members_count} members
                </p>
              </div>
            </div>
            {showFollow && (
              <Button
                variant={community.following ? "default" : "outline"}
                size="sm"
                onClick={() => handleFollowCommunity(community.id)}
              >
                {community.following ? 'Following' : 'Follow'}
              </Button>
            )}
          </div>

          <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
            {community.description}
          </p>

          {(community.location || community.website) && (
            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
              {community.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{community.location}</span>
                </div>
              )}
              {community.website && (
                <div className="flex items-center space-x-1">
                  <ExternalLink className="w-4 h-4" />
                  <span>Website</span>
                </div>
              )}
            </div>
          )}

          {/* Recent Activity Preview */}
          {community.recent_activity && community.recent_activity.length > 0 && (
            <div className="border-t border-gray-100 dark:border-gray-700 pt-3">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Recent Activity
              </h4>
              <div className="space-y-2">
                {community.recent_activity.slice(0, 2).map((activity) => (
                  <div key={activity.id} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      {activity.type === 'event' && <Calendar className="w-4 h-4 text-blue-500" />}
                      {activity.type === 'announcement' && <Award className="w-4 h-4 text-green-500" />}
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.title}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {activity.content}
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      <span>{activity.likes_count} likes</span>
                      <span>{activity.comments_count} comments</span>
                      <span>{new Date(activity.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-24 bg-gray-300"></div>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                </div>
              </div>
              <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="following">Following</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="my-communities">My Communities</TabsTrigger>
        </TabsList>

        <TabsContent value="following" className="mt-6">
          <div className="space-y-6">
            {communities.filter(c => c.following).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                    No communities yet
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Start following colleges, clubs, and groups to see their updates here
                  </p>
                  <Button onClick={() => setActiveTab('discover')}>
                    Discover Communities
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {communities.filter(c => c.following).map(community => 
                  renderCommunityCard(community, false)
                )}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="discover" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span>Suggested for you</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {suggestedCommunities.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 col-span-2 text-center py-4">
                      No suggestions available yet
                    </p>
                  ) : (
                    suggestedCommunities.map(community => renderCommunityCard(community))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Categories */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <School className="w-12 h-12 mx-auto text-green-600 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Colleges</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Official college pages and communities
                  </p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 mx-auto text-purple-600 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Clubs</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Join student clubs and organizations
                  </p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Award className="w-12 h-12 mx-auto text-blue-600 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Groups</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Connect with interest-based groups
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="my-communities" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Create a Community</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Start your own club or group and bring people together around shared interests.
                </p>
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Create Community
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Communities you manage</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  You don't manage any communities yet
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}