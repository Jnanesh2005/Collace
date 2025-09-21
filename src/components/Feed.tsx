import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader } from './ui/card'
import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Heart, MessageCircle, Share, Plus, Image as ImageIcon, Video, Type, BarChart3 } from 'lucide-react'
import { toast } from 'sonner@2.0.3'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface FeedProps {
  user: any
  supabase: any
}

interface Post {
  id: string
  user_id: string
  content: string
  type: 'text' | 'image' | 'video' | 'poll'
  media_url?: string
  poll_options?: string[]
  created_at: string
  likes_count: number
  comments_count: number
  user_name: string
  user_avatar?: string
  liked_by_user: boolean
}

interface Story {
  id: string
  user_id: string
  user_name: string
  user_avatar?: string
  media_url: string
  created_at: string
}

export function Feed({ user, supabase }: FeedProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [newPost, setNewPost] = useState('')
  const [postType, setPostType] = useState<'text' | 'image' | 'video' | 'poll'>('text')
  const [showCreatePost, setShowCreatePost] = useState(false)

  useEffect(() => {
    fetchFeedData()
  }, [])

  const fetchFeedData = async () => {
    try {
      // Fetch posts and stories from server
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/feed`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setPosts(data.posts || [])
        setStories(data.stories || [])
      }
    } catch (error) {
      console.error('Error fetching feed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async () => {
    if (!user) {
      toast.error('Please log in to create posts')
      return
    }
    if (!newPost.trim()) return

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          content: newPost,
          type: postType
        })
      })

      if (response.ok) {
        toast.success('Post created successfully!')
        setNewPost('')
        setShowCreatePost(false)
        fetchFeedData() // Refresh feed
      } else {
        toast.error('Failed to create post')
      }
    } catch (error) {
      console.error('Error creating post:', error)
      toast.error('Failed to create post')
    }
  }

  const handleLikePost = async (postId: string) => {
    if (!user) {
      toast.error('Please log in to like posts')
      return
    }
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ user_id: user.id })
      })

      if (response.ok) {
        // Update local state
        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                liked_by_user: !post.liked_by_user,
                likes_count: post.liked_by_user ? post.likes_count - 1 : post.likes_count + 1
              }
            : post
        ))
      }
    } catch (error) {
      console.error('Error liking post:', error)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
              <div className="ml-3 flex-1">
                <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-1/6"></div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Stories Section */}
      <Card>
        <CardContent className="p-4">
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {/* Add Story Button */}
            <div 
              className={`flex flex-col items-center space-y-2 min-w-0 ${user ? 'cursor-pointer' : 'opacity-50'}`}
              onClick={() => !user && toast.error('Please log in to add stories')}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {user ? 'Your Story' : 'Add Story'}
              </span>
            </div>

            {/* User Stories */}
            {stories.map((story) => (
              <div key={story.id} className="flex flex-col items-center space-y-2 min-w-0">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-0.5">
                  <Avatar className="w-full h-full">
                    <AvatarImage src={story.user_avatar} />
                    <AvatarFallback>{story.user_name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-16">
                  {story.user_name}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Post */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback>{user?.user_metadata?.name?.charAt(0) || 'G'}</AvatarFallback>
            </Avatar>
            {user ? (
              <Dialog open={showCreatePost} onOpenChange={setShowCreatePost}>
                <DialogTrigger asChild>
                  <Input
                    placeholder="What's on your mind?"
                    className="flex-1 cursor-pointer"
                    readOnly
                  />
                </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Post</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex space-x-2">
                    <Button
                      variant={postType === 'text' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setPostType('text')}
                    >
                      <Type className="w-4 h-4 mr-1" />
                      Text
                    </Button>
                    <Button
                      variant={postType === 'image' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setPostType('image')}
                    >
                      <ImageIcon className="w-4 h-4 mr-1" />
                      Photo
                    </Button>
                    <Button
                      variant={postType === 'video' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setPostType('video')}
                    >
                      <Video className="w-4 h-4 mr-1" />
                      Video
                    </Button>
                    <Button
                      variant={postType === 'poll' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setPostType('poll')}
                    >
                      <BarChart3 className="w-4 h-4 mr-1" />
                      Poll
                    </Button>
                  </div>
                  <Textarea
                    placeholder="What's happening at your college?"
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    rows={4}
                  />
                  <Button onClick={handleCreatePost} className="w-full">
                    Share Post
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            ) : (
              <div className="flex-1 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-500 dark:text-gray-400">
                <p>Sign in to share your thoughts with the community</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-gray-500 dark:text-gray-400">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p>Be the first to share something with your college community!</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <Avatar>
                  <AvatarImage src={post.user_avatar} />
                  <AvatarFallback>{post.user_name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-3 flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white">{post.user_name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(post.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-900 dark:text-white mb-4">{post.content}</p>
                
                {post.media_url && (
                  <div className="mb-4">
                    {post.type === 'image' ? (
                      <img
                        src={post.media_url}
                        alt="Post content"
                        className="w-full rounded-lg max-h-96 object-cover"
                      />
                    ) : post.type === 'video' ? (
                      <video
                        src={post.media_url}
                        controls
                        className="w-full rounded-lg max-h-96"
                      />
                    ) : null}
                  </div>
                )}

                <div className="flex items-center space-x-6 pt-2 border-t border-gray-100 dark:border-gray-700">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLikePost(post.id)}
                    className={`${post.liked_by_user ? 'text-red-500' : 'text-gray-500'}`}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${post.liked_by_user ? 'fill-current' : ''}`} />
                    {post.likes_count}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {post.comments_count}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <Share className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}