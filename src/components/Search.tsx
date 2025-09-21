import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Search as SearchIcon, Users, School, Hash, TrendingUp } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface SearchProps {
  user: any
  supabase: any
}

interface SearchResult {
  id: string
  type: 'user' | 'college' | 'club' | 'hashtag'
  name: string
  avatar?: string
  description?: string
  college?: string
  members_count?: number
  verified?: boolean
}

export function Search({ user, supabase }: SearchProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [trendingTags, setTrendingTags] = useState<string[]>([])
  const [suggestedUsers, setSuggestedUsers] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchTrendingAndSuggestions()
  }, [])

  useEffect(() => {
    if (searchQuery.trim()) {
      const debounceTimer = setTimeout(() => {
        handleSearch()
      }, 300)
      return () => clearTimeout(debounceTimer)
    } else {
      setSearchResults([])
    }
  }, [searchQuery])

  const fetchTrendingAndSuggestions = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/search/trending`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setTrendingTags(data.trending_tags || [])
        setSuggestedUsers(data.suggested_users || [])
      }
    } catch (error) {
      console.error('Error fetching trending:', error)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/search?q=${encodeURIComponent(searchQuery)}&type=${activeTab}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setSearchResults(data.results || [])
      }
    } catch (error) {
      console.error('Error searching:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFollow = async (targetId: string, targetType: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-afc6c4f7/follow`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          target_id: targetId,
          target_type: targetType
        })
      })

      if (response.ok) {
        // Update UI to show followed status
        console.log('Followed successfully')
      }
    } catch (error) {
      console.error('Error following:', error)
    }
  }

  const renderSearchResult = (result: SearchResult) => {
    const getIcon = () => {
      switch (result.type) {
        case 'user':
          return <Users className="w-5 h-5 text-blue-500" />
        case 'college':
          return <School className="w-5 h-5 text-green-500" />
        case 'club':
          return <Users className="w-5 h-5 text-purple-500" />
        case 'hashtag':
          return <Hash className="w-5 h-5 text-pink-500" />
        default:
          return null
      }
    }

    return (
      <Card key={result.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {result.type === 'hashtag' ? (
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Hash className="w-5 h-5 text-white" />
                </div>
              ) : (
                <Avatar>
                  <AvatarImage src={result.avatar} />
                  <AvatarFallback>{result.name.charAt(0)}</AvatarFallback>
                </Avatar>
              )}
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {result.name}
                  </h3>
                  {result.verified && (
                    <Badge variant="secondary" className="text-xs">
                      Verified
                    </Badge>
                  )}
                  {getIcon()}
                </div>
                {result.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {result.description}
                  </p>
                )}
                {result.college && (
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    {result.college}
                  </p>
                )}
                {result.members_count && (
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    {result.members_count} members
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleFollow(result.id, result.type)}
            >
              {result.type === 'user' ? 'Add Friend' : 'Follow'}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search for users, colleges, clubs, or hashtags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchQuery ? (
        <div>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="user">Users</TabsTrigger>
              <TabsTrigger value="college">Colleges</TabsTrigger>
              <TabsTrigger value="club">Clubs</TabsTrigger>
              <TabsTrigger value="hashtag">Tags</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {searchResults.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <SearchIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2">
                          No results found
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400">
                          Try searching for something else
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    searchResults.map(renderSearchResult)
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      ) : (
        /* Discover Content */
        <div className="space-y-6">
          {/* Trending Hashtags */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <span>Trending on Collace</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {trendingTags.length === 0 ? (
                  ['#CampusLife', '#StudyTips', '#CollegeFun', '#Exams', '#Graduation'].map((tag) => (
                    <Button
                      key={tag}
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchQuery(tag)}
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      {tag}
                    </Button>
                  ))
                ) : (
                  trendingTags.map((tag) => (
                    <Button
                      key={tag}
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchQuery(tag)}
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      #{tag}
                    </Button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Suggested Users */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>People you might know</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {suggestedUsers.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                    No suggestions available yet
                  </p>
                ) : (
                  suggestedUsers.map(renderSearchResult)
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Explore Collace</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center space-y-2"
                  onClick={() => setSearchQuery('college')}
                >
                  <School className="w-6 h-6 text-green-600" />
                  <span className="text-sm">Find Colleges</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center space-y-2"
                  onClick={() => setSearchQuery('club')}
                >
                  <Users className="w-6 h-6 text-purple-600" />
                  <span className="text-sm">Join Clubs</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}