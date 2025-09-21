import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2.39.7'
import * as kv from './kv_store.tsx'

const app = new Hono()

// CORS middleware - more permissive for development
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
  credentials: true
}))

// Logger middleware
app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Helper function to verify user authentication
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1]
  if (!accessToken) return null
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken)
  if (error || !user) return null
  
  return user
}

// Signup endpoint
app.post('/make-server-afc6c4f7/signup', async (c) => {
  console.log('Signup endpoint called')
  try {
    const body = await c.req.json()
    console.log('Signup request body:', body)
    const { email, password, name, college } = body

    if (!email || !password || !name || !college) {
      console.log('Missing required fields')
      return c.json({ error: 'All fields are required' }, 400)
    }

    // Validate college email (allow test emails for demo)
    const collegeEmailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]*\.(edu|ac\.|university|college)/
    const testEmailPattern = /^test\d*@(example\.com|test\.com|demo\.edu)$/
    if (!collegeEmailPattern.test(email) && !email.includes('.edu') && !email.includes('.ac.') && !testEmailPattern.test(email)) {
      console.log('Invalid college email:', email)
      return c.json({ error: 'Please use a valid college email address' }, 400)
    }

    console.log('Creating user in Supabase...')
    // Create user with auto email confirmation
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, college },
      email_confirm: true // Auto-confirm since email server not configured
    })

    if (error) {
      console.error('Supabase signup error:', error)
      return c.json({ error: error.message }, 400)
    }

    console.log('User created successfully:', data.user.id)

    // Store additional profile info in KV store
    try {
      await kv.set(`profile:${data.user.id}`, {
        id: data.user.id,
        name,
        email,
        college,
        bio: '',
        location: '',
        website: '',
        avatar_url: '',
        cover_photo: '',
        followers_count: 0,
        following_count: 0,
        posts_count: 0,
        joined_date: new Date().toISOString()
      })
      console.log('Profile stored in KV store')
    } catch (kvError) {
      console.error('KV store error:', kvError)
      // Continue even if KV store fails
    }

    return c.json({ success: true, user: data.user })
  } catch (error) {
    console.error('Signup endpoint error:', error)
    return c.json({ error: 'Failed to create account: ' + error.message }, 500)
  }
})

// Get feed data
app.get('/make-server-afc6c4f7/feed', async (c) => {
  try {
    // Get sample posts and stories
    const posts = await kv.getByPrefix('post:') || []
    const stories = await kv.getByPrefix('story:') || []

    // Sort posts by creation date
    const sortedPosts = posts.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    return c.json({
      posts: sortedPosts.slice(0, 20), // Limit to 20 posts
      stories: stories.slice(0, 10) // Limit to 10 stories
    })
  } catch (error) {
    console.error('Feed error:', error)
    return c.json({ error: 'Failed to fetch feed' }, 500)
  }
})

// Create a post
app.post('/make-server-afc6c4f7/posts', async (c) => {
  try {
    const { user_id, content, type, media_url } = await c.req.json()

    const postId = crypto.randomUUID()
    const post = {
      id: postId,
      user_id,
      content,
      type,
      media_url,
      created_at: new Date().toISOString(),
      likes_count: 0,
      comments_count: 0,
      user_name: 'User', // Would normally fetch from profile
      user_avatar: '',
      liked_by_user: false
    }

    await kv.set(`post:${postId}`, post)

    // Update user's post count
    const profile = await kv.get(`profile:${user_id}`)
    if (profile) {
      profile.posts_count = (profile.posts_count || 0) + 1
      await kv.set(`profile:${user_id}`, profile)
    }

    return c.json({ success: true, post })
  } catch (error) {
    console.error('Create post error:', error)
    return c.json({ error: 'Failed to create post' }, 500)
  }
})

// Like/unlike a post
app.post('/make-server-afc6c4f7/posts/:id/like', async (c) => {
  try {
    const postId = c.req.param('id')
    const { user_id } = await c.req.json()

    const post = await kv.get(`post:${postId}`)
    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }

    // Toggle like status (simplified - in real app would track individual likes)
    post.liked_by_user = !post.liked_by_user
    post.likes_count = post.liked_by_user ? 
      (post.likes_count || 0) + 1 : 
      Math.max((post.likes_count || 0) - 1, 0)

    await kv.set(`post:${postId}`, post)

    return c.json({ success: true })
  } catch (error) {
    console.error('Like post error:', error)
    return c.json({ error: 'Failed to like post' }, 500)
  }
})

// Get blips (reels)
app.get('/make-server-afc6c4f7/blips', async (c) => {
  try {
    const blips = await kv.getByPrefix('blip:') || []
    
    // Sort by creation date
    const sortedBlips = blips.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    return c.json({ blips: sortedBlips })
  } catch (error) {
    console.error('Blips error:', error)
    return c.json({ error: 'Failed to fetch blips' }, 500)
  }
})

// Like/unlike a blip
app.post('/make-server-afc6c4f7/blips/:id/like', async (c) => {
  try {
    const blipId = c.req.param('id')
    const { user_id } = await c.req.json()

    const blip = await kv.get(`blip:${blipId}`)
    if (!blip) {
      return c.json({ error: 'Blip not found' }, 404)
    }

    // Toggle like status
    blip.liked_by_user = !blip.liked_by_user
    blip.likes_count = blip.liked_by_user ? 
      (blip.likes_count || 0) + 1 : 
      Math.max((blip.likes_count || 0) - 1, 0)

    await kv.set(`blip:${blipId}`, blip)

    return c.json({ success: true })
  } catch (error) {
    console.error('Like blip error:', error)
    return c.json({ error: 'Failed to like blip' }, 500)
  }
})

// Search endpoint
app.get('/make-server-afc6c4f7/search', async (c) => {
  try {
    const query = c.req.query('q')
    const type = c.req.query('type') || 'all'

    if (!query) {
      return c.json({ results: [] })
    }

    let results: any[] = []

    // Search in different data types based on filter
    if (type === 'all' || type === 'user') {
      const profiles = await kv.getByPrefix('profile:') || []
      const userResults = profiles
        .filter(profile => 
          profile.name?.toLowerCase().includes(query.toLowerCase()) ||
          profile.college?.toLowerCase().includes(query.toLowerCase())
        )
        .map(profile => ({
          id: profile.id,
          type: 'user',
          name: profile.name,
          avatar: profile.avatar_url,
          description: profile.bio,
          college: profile.college
        }))
      results.push(...userResults)
    }

    if (type === 'all' || type === 'college') {
      const communities = await kv.getByPrefix('community:') || []
      const collegeResults = communities
        .filter(community => 
          community.type === 'college' &&
          community.name?.toLowerCase().includes(query.toLowerCase())
        )
        .map(community => ({
          id: community.id,
          type: 'college',
          name: community.name,
          avatar: community.avatar,
          description: community.description,
          members_count: community.members_count,
          verified: community.verified
        }))
      results.push(...collegeResults)
    }

    return c.json({ results: results.slice(0, 50) })
  } catch (error) {
    console.error('Search error:', error)
    return c.json({ error: 'Failed to search' }, 500)
  }
})

// Get trending data for search
app.get('/make-server-afc6c4f7/search/trending', async (c) => {
  try {
    // Return sample trending data
    return c.json({
      trending_tags: ['CampusLife', 'StudyTips', 'CollegeFun', 'Exams', 'Graduation'],
      suggested_users: []
    })
  } catch (error) {
    console.error('Trending error:', error)
    return c.json({ error: 'Failed to fetch trending' }, 500)
  }
})

// Get social/communities data
app.get('/make-server-afc6c4f7/social', async (c) => {
  try {
    const communities = await kv.getByPrefix('community:') || []
    
    return c.json({
      communities: communities.slice(0, 20),
      suggested: communities.slice(0, 6)
    })
  } catch (error) {
    console.error('Social error:', error)
    return c.json({ error: 'Failed to fetch social data' }, 500)
  }
})

// Follow/unfollow a community
app.post('/make-server-afc6c4f7/communities/:id/follow', async (c) => {
  try {
    const communityId = c.req.param('id')
    const { user_id } = await c.req.json()

    const community = await kv.get(`community:${communityId}`)
    if (!community) {
      return c.json({ error: 'Community not found' }, 404)
    }

    // Toggle follow status (simplified)
    community.following = !community.following

    await kv.set(`community:${communityId}`, community)

    return c.json({ success: true })
  } catch (error) {
    console.error('Follow community error:', error)
    return c.json({ error: 'Failed to follow community' }, 500)
  }
})

// Get user profile
app.get('/make-server-afc6c4f7/profile/:id', async (c) => {
  try {
    const userId = c.req.param('id')
    
    const profile = await kv.get(`profile:${userId}`)
    const userPosts = await kv.getByPrefix(`post:`) || []
    
    // Filter posts by user
    const posts = userPosts.filter(post => post.user_id === userId)

    return c.json({
      profile,
      posts: posts.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    })
  } catch (error) {
    console.error('Profile error:', error)
    return c.json({ error: 'Failed to fetch profile' }, 500)
  }
})

// Update user profile
app.put('/make-server-afc6c4f7/profile/:id', async (c) => {
  try {
    const userId = c.req.param('id')
    const updates = await c.req.json()

    const profile = await kv.get(`profile:${userId}`)
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    // Update profile with new data
    const updatedProfile = {
      ...profile,
      ...updates
    }

    await kv.set(`profile:${userId}`, updatedProfile)

    return c.json({ success: true, profile: updatedProfile })
  } catch (error) {
    console.error('Update profile error:', error)
    return c.json({ error: 'Failed to update profile' }, 500)
  }
})

// Follow user/community
app.post('/make-server-afc6c4f7/follow', async (c) => {
  try {
    const { user_id, target_id, target_type } = await c.req.json()

    // Store follow relationship
    const followId = crypto.randomUUID()
    await kv.set(`follow:${followId}`, {
      id: followId,
      user_id,
      target_id,
      target_type,
      created_at: new Date().toISOString()
    })

    return c.json({ success: true })
  } catch (error) {
    console.error('Follow error:', error)
    return c.json({ error: 'Failed to follow' }, 500)
  }
})

// Health check
app.get('/make-server-afc6c4f7/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Root endpoint
app.get('/make-server-afc6c4f7/', (c) => {
  return c.json({ message: 'Collace API Server', version: '1.0.0', timestamp: new Date().toISOString() })
})

// Seed some sample data on startup
async function seedSampleData() {
  try {
    // Check if data already exists
    const existingPosts = await kv.getByPrefix('post:')
    if (existingPosts && existingPosts.length > 0) {
      return // Data already seeded
    }

    // Create sample posts
    const samplePosts = [
      {
        id: 'post-1',
        user_id: 'sample-user-1',
        content: 'Just finished my midterm exams! Time to celebrate 🎉',
        type: 'text',
        created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        likes_count: 15,
        comments_count: 3,
        user_name: 'Alex Johnson',
        user_avatar: '',
        liked_by_user: false
      },
      {
        id: 'post-2',
        user_id: 'sample-user-2',
        content: 'Beautiful sunset from our campus library! #CampusLife',
        type: 'text',
        created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        likes_count: 28,
        comments_count: 7,
        user_name: 'Sarah Chen',
        user_avatar: '',
        liked_by_user: false
      }
    ]

    for (const post of samplePosts) {
      await kv.set(`post:${post.id}`, post)
    }

    // Create sample communities
    const sampleCommunities = [
      {
        id: 'community-1',
        name: 'Stanford University',
        type: 'college',
        description: 'Official Stanford University community',
        avatar: '',
        cover_image: '',
        members_count: 15000,
        verified: true,
        location: 'Stanford, CA',
        website: 'https://stanford.edu',
        following: false,
        recent_activity: []
      },
      {
        id: 'community-2',
        name: 'Computer Science Club',
        type: 'club',
        description: 'For all CS enthusiasts and students',
        avatar: '',
        members_count: 250,
        verified: false,
        following: false,
        recent_activity: []
      }
    ]

    for (const community of sampleCommunities) {
      await kv.set(`community:${community.id}`, community)
    }

    console.log('Sample data seeded successfully')
  } catch (error) {
    console.error('Error seeding sample data:', error)
  }
}

// Initialize server
async function startServer() {
  console.log('Starting Collace API Server...')
  
  // Check environment variables
  if (!Deno.env.get('SUPABASE_URL') || !Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) {
    console.error('Missing required environment variables: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    throw new Error('Missing required environment variables')
  }
  
  console.log('Environment variables loaded')
  console.log('Supabase URL:', Deno.env.get('SUPABASE_URL'))
  
  // Seed initial data
  await seedSampleData()
  
  console.log('Collace API Server started successfully')
  console.log('Available endpoints:')
  console.log('  GET  /make-server-afc6c4f7/')
  console.log('  GET  /make-server-afc6c4f7/health')
  console.log('  POST /make-server-afc6c4f7/signup')
  console.log('  GET  /make-server-afc6c4f7/feed')
  console.log('  POST /make-server-afc6c4f7/posts')
  console.log('  GET  /make-server-afc6c4f7/search')
  console.log('  GET  /make-server-afc6c4f7/social')
}

// Start the server
startServer().then(() => {
  Deno.serve(app.fetch)
}).catch((error) => {
  console.error('Failed to start server:', error)
  Deno.exit(1)
})