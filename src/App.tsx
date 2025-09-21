import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './utils/supabase/info'
import { AuthModal } from './components/AuthModal'
import { Feed } from './components/Feed'
import { Blips } from './components/Blips'
import { Search } from './components/Search'
import { Profile } from './components/Profile'
import { Social } from './components/Social'
import { Home, Video, Search as SearchIcon, User, Users, MessageCircle, Bell, Moon, Sun } from 'lucide-react'
import { Button } from './components/ui/button'
import { Toaster } from './components/ui/sonner'

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
)

export default function App() {
  const [activeTab, setActiveTab] = useState('feed')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showLanding, setShowLanding] = useState(true)

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
      }
      setLoading(false)
    }
    
    checkSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
      if (event === 'SIGNED_IN') {
        setShowAuth(false)
      }
    })

    // Check for dark mode preference
    const isDark = localStorage.getItem('darkMode') === 'true'
    setDarkMode(isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
    }

    return () => subscription.unsubscribe()
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', newDarkMode.toString())
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setActiveTab('feed')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Collace
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Connecting College Communities</p>
        </div>
      </div>
    )
  }

  // Show landing page on first visit
  if (showLanding && !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-purple-900">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
              Collace
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              The Social Platform for College Communities
            </p>
            <Button 
              onClick={toggleDarkMode}
              variant="outline"
              size="sm"
              className="absolute top-4 right-4"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Connect with Peers</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Find and connect with students from your college</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Share Moments</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Post photos, videos, and stories from campus life</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Join Communities</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Discover clubs, groups, and college communities</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                Explore Collace
              </h2>
              <Button 
                onClick={() => setShowLanding(false)}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-lg text-lg font-semibold"
              >
                Get Started
              </Button>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-4">
                Browse as guest or sign up to post content
              </p>
            </div>
          </div>
        </div>

        {showAuth && (
          <AuthModal 
            isOpen={showAuth} 
            onClose={() => setShowAuth(false)} 
            supabase={supabase}
          />
        )}
      </div>
    )
  }

  const tabs = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'blips', label: 'Blips', icon: Video },
    { id: 'search', label: 'Search', icon: SearchIcon },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'feed':
        return <Feed user={user} supabase={supabase} />
      case 'blips':
        return <Blips user={user} supabase={supabase} />
      case 'search':
        return <Search user={user} supabase={supabase} />
      case 'social':
        return <Social user={user} supabase={supabase} />
      case 'profile':
        return <Profile user={user} supabase={supabase} onSignOut={handleSignOut} />
      default:
        return <Feed user={user} supabase={supabase} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Collace
            </h1>
            
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <Button variant="ghost" size="sm">
                    <MessageCircle className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Bell className="w-5 h-5" />
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    onClick={() => setShowAuth(true)}
                    variant="outline" 
                    size="sm"
                  >
                    Login
                  </Button>
                  <Button 
                    onClick={() => setShowAuth(true)}
                    size="sm"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    Sign Up
                  </Button>
                </>
              )}
              <Button onClick={toggleDarkMode} variant="ghost" size="sm">
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around h-16">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                    isActive 
                      ? 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20' 
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>
      <Toaster />
      
      {showAuth && (
        <AuthModal 
          isOpen={showAuth} 
          onClose={() => setShowAuth(false)} 
          supabase={supabase}
        />
      )}
    </div>
  )
}