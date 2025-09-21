import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Label } from './ui/label'
import { 
  Settings, 
  Camera, 
  MapPin, 
  Calendar, 
  Link as LinkIcon, 
  Mail, 
  School,
  Grid3X3,
  User,
  LogOut,
  Edit,
  Plus
} from 'lucide-react'
import { toast } from 'sonner@2.0.3'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface ProfileProps {
  user: any
  supabase: any
  onSignOut: () => void
}

interface UserProfile {
  id: string
  name: string
  email: string
  bio?: string
  college?: string
  location?: string
  website?: string
  avatar_url?: string
  cover_photo?: string
  followers_count: number
  following_count: number
  posts_count: number
  joined_date: string
}

interface Post {
  id: string
  content: string
  type: string
  media_url?: string
  created_at: string
  likes_count: number
  comments_count: number
}

export function Profile({ user, supabase, onSignOut }: ProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    location: '',
    website: '',
    college: ''
  })

  useEffect(() => {
    if (user) {
      fetchProfile()
    } else {
      setLoading(false)
    }
  }, [user])
  
  // Show guest profile view
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <User className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Create Your Profile
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Sign in to create your profile and connect with your college community
            </p>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              onClick={() => toast.info('Please use the login button in the header to sign in')}
            >
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const fetchProfile = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/profile/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(data.profile)
        setPosts(data.posts || [])
        setProfileForm({
          name: data.profile?.name || user.user_metadata?.name || '',
          bio: data.profile?.bio || '',
          location: data.profile?.location || '',
          website: data.profile?.website || '',
          college: data.profile?.college || ''
        })
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/profile/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileForm)
      })

      if (response.ok) {
        toast.success('Profile updated successfully!')
        setEditingProfile(false)
        fetchProfile()
      } else {
        toast.error('Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update profile')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Card>
          <div className="h-32 bg-gray-300"></div>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-gray-300 rounded-full"></div>
              <div className="flex-1">
                <div className="h-6 bg-gray-300 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        {/* Cover Photo */}
        <div className="h-32 bg-gradient-to-r from-purple-500 to-pink-500 relative">
          {profile?.cover_photo && (
            <img
              src={profile.cover_photo}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          )}
          <Button
            variant="secondary"
            size="sm"
            className="absolute bottom-4 right-4"
          >
            <Camera className="w-4 h-4 mr-1" />
            Edit Cover
          </Button>
        </div>

        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
            {/* Profile Picture */}
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-white dark:border-gray-800">
                <AvatarImage src={profile?.avatar_url || user.user_metadata?.avatar_url} />
                <AvatarFallback className="text-2xl">
                  {(profile?.name || user.user_metadata?.name || 'U').charAt(0)}
                </AvatarFallback>
              </Avatar>
              <Button
                variant="secondary"
                size="sm"
                className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0"
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {profile?.name || user.user_metadata?.name || 'User'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {profile?.email || user.email}
              </p>
              {profile?.bio && (
                <p className="text-gray-700 dark:text-gray-300 mt-2">
                  {profile.bio}
                </p>
              )}

              {/* Profile Details */}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600 dark:text-gray-400">
                {profile?.college && (
                  <div className="flex items-center space-x-1">
                    <School className="w-4 h-4" />
                    <span>{profile.college}</span>
                  </div>
                )}
                {profile?.location && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile?.website && (
                  <div className="flex items-center space-x-1">
                    <LinkIcon className="w-4 h-4" />
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">
                      Website
                    </a>
                  </div>
                )}
                {profile?.joined_date && (
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(profile.joined_date).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center space-x-6 mt-4">
                <div className="text-center">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {profile?.posts_count || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Posts</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {profile?.followers_count || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Followers</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {profile?.following_count || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Following</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col space-y-2">
              <Dialog open={editingProfile} onOpenChange={setEditingProfile}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        placeholder="Tell us about yourself..."
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="college">College</Label>
                      <Input
                        id="college"
                        placeholder="Your college name"
                        value={profileForm.college}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, college: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="City, Country"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        placeholder="https://yourwebsite.com"
                        value={profileForm.website}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, website: e.target.value }))}
                      />
                    </div>
                    <Button onClick={handleUpdateProfile} className="w-full">
                      Save Changes
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Button variant="outline">
                <Settings className="w-4 h-4 mr-1" />
                Settings
              </Button>

              <Button variant="outline" onClick={onSignOut} className="text-red-600 hover:text-red-700">
                <LogOut className="w-4 h-4 mr-1" />
                Sign Out
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Content */}
      <Tabs defaultValue="posts" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts" className="flex items-center space-x-2">
            <Grid3X3 className="w-4 h-4" />
            <span>Posts</span>
          </TabsTrigger>
          <TabsTrigger value="about" className="flex items-center space-x-2">
            <User className="w-4 h-4" />
            <span>About</span>
          </TabsTrigger>
          <TabsTrigger value="friends" className="flex items-center space-x-2">
            <Mail className="w-4 h-4" />
            <span>Friends</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-6">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Grid3X3 className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                  No posts yet
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  Share your first post to start building your profile
                </p>
                <Button>
                  <Plus className="w-4 h-4 mr-1" />
                  Create Post
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {posts.map((post) => (
                <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-0">
                    {post.media_url ? (
                      <div className="aspect-square">
                        {post.type === 'image' ? (
                          <img
                            src={post.media_url}
                            alt="Post"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <video
                            src={post.media_url}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 p-4 flex items-center justify-center">
                        <p className="text-white text-center line-clamp-3">
                          {post.content}
                        </p>
                      </div>
                    )}
                    <div className="p-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                        <span>{post.likes_count} likes</span>
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="about" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Bio</h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    {profile?.bio || 'No bio added yet.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Education</h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    {profile?.college || 'No education info added yet.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Contact</h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600 dark:text-gray-400">{profile?.email}</span>
                    </div>
                    {profile?.website && (
                      <div className="flex items-center space-x-2">
                        <LinkIcon className="w-4 h-4 text-gray-500" />
                        <a 
                          href={profile.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-purple-600 hover:underline"
                        >
                          {profile.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="friends" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Friends</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No friends to show yet. Start connecting with your college peers!
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}