import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Navbar from './Navbar'
import BackButton from './BackButton'
import BlogCard from './BlogCard'
import Loader from './loader'
import { BLOG_CATEGORIES } from '../assets/assets'
import { fetchBlogs, getStoredUser } from '../utils/api'

const getLikeCount = (blog) =>
  Array.isArray(blog?.likes) ? blog.likes.length : Number(blog?.likes) || 0

const TRENDING_TAGS = [
  '#AI',
  '#Minimalism',
  '#RemoteWork',
  '#SlowTravel',
  '#Mindfulness',
  '#ActiveRecall',
]

const BlogList = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category') || 'All'
  const sortBy = searchParams.get('sort') === 'popular' ? 'popular' : 'latest'
  const searchQuery = searchParams.get('q') || ''
  const [blogs, setBlogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  const updateParams = (updates) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === '' ||
            value == null ||
            (key === 'category' && value === 'All') ||
            (key === 'sort' && value === 'latest')
          ) {
            next.delete(key)
          } else {
            next.set(key, value)
          }
        })
        return next
      },
      { replace: true }
    )
  }

  const setSelectedCategory = (category) => updateParams({ category })
  const setSortBy = (sort) => updateParams({ sort })
  const setSearchQuery = (q) => updateParams({ q })

  const handleStartWritingClick = (e) => {
    if (!getStoredUser()) {
      e.preventDefault()
      toast.info('Please login first to start writing a blog.', {
        toastId: 'auth-required-write',
      })
      navigate('/login')
    }
  }

  useEffect(() => {
    let active = true
    fetchBlogs({ status: 'published' })
      .then((apiBlogs) => {
        if (active) {
          setBlogs(Array.isArray(apiBlogs) ? apiBlogs : [])
        }
      })
      .catch(() => {
        if (active) setBlogs([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const availableCategories = useMemo(() => {
    const seen = new Set(BLOG_CATEGORIES.map((c) => c.toLowerCase()))
    const list = [...BLOG_CATEGORIES]
    blogs.forEach((blog) => {
      const cat = String(blog?.category || '').trim()
      if (cat && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase())
        list.push(cat)
      }
    })
    return list
  }, [blogs])

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = blogs.filter((blog) => {
      const authorName =
        typeof blog.author === 'object' ? blog.author?.name || '' : blog.author || ''
      const matchesCategory =
        selectedCategory === 'All' ||
        String(blog.category || '').toLowerCase() === selectedCategory.toLowerCase()
      const matchesSearch =
        !q ||
        blog.title.toLowerCase().includes(q) ||
        authorName.toLowerCase().includes(q) ||
        blog.category.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })

    if (sortBy === 'popular') {
      return list
        .filter((blog) => getLikeCount(blog) > 0)
        .sort((a, b) => {
          const diff = getLikeCount(b) - getLikeCount(a)
          if (diff !== 0) return diff
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        })
    }

    return [...list].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
  }, [blogs, selectedCategory, searchQuery, sortBy])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F7FF] via-white to-[#F7F6FF] text-slate-900">
      <Navbar showSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F2EFFF] via-[#F6F4FF] to-[#F8F7FF] border-b border-indigo-100/80">
        <div
          className="pointer-events-none absolute -top-24 -right-20 w-96 h-96 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(199, 210, 254, 0.36) 0%, rgba(199, 210, 254, 0) 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-4 left-4 w-80 h-80 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(233, 213, 255, 0.32) 0%, rgba(233, 213, 255, 0) 70%)",
          }}
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-9 sm:py-11 flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-up">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-[#5B3DF5] border border-indigo-200/80 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5B3DF5]" />
              Curated Community Library
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              Explore Blogs
            </h1>
            <p className="mt-2 text-base text-slate-600 max-w-xl">
              Discover amazing stories, ideas, and fresh perspectives across
              technology, wellness, travel, and everyday life.
            </p>
          </div>

          <BackButton to="/" label="Back to Home" className="self-start md:self-auto" />
        </div>
      </section>

      {/* Main Content: Category Sidebar + Blog Grid */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Category Sidebar */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24 animate-fade-up delay-100">
            <div className="bg-white border border-indigo-100 rounded-2xl p-4 shadow-sm shadow-indigo-500/5">
              <div className="flex items-center justify-between mb-3 px-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  Categories
                </h2>
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {availableCategories.map((category) => {
                  const isActive = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] text-white font-semibold shadow-md shadow-indigo-500/20'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-[#F5F3FF]'
                      }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Popular Topics Card */}
            <div className="hidden lg:block bg-gradient-to-br from-[#F5F3FF] to-[#FAF9FF] border border-indigo-100 rounded-2xl p-4">
              <h3 className="text-sm font-bold text-slate-900">Popular Topics</h3>
              <p className="mt-1 text-xs text-slate-500">
                Tap a tag to quick-filter stories
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {TRENDING_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSearchQuery(tag.replace('#', ''))}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-white text-[#5B3DF5] border border-indigo-200/70 hover:bg-[#5B3DF5] hover:text-white hover:border-[#5B3DF5] transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Writer Promo Card */}
            <div className="hidden lg:block rounded-2xl p-5 bg-gradient-to-br from-[#5B3DF5] via-[#4F46E5] to-[#4338CA] text-white shadow-md shadow-indigo-500/20">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Become a Creator
              </p>
              <h3 className="mt-1.5 text-lg font-bold leading-snug">
                Share your voice with thousands of readers
              </h3>
              <p className="mt-1.5 text-xs text-indigo-50/90 leading-relaxed">
                Publish guides, stories, and ideas across any category in minutes.
              </p>
              <Link
                to="/add-blog"
                onClick={handleStartWritingClick}
                className="mt-4 inline-block px-4 py-2 rounded-full text-xs font-bold bg-white text-[#5B3DF5] hover:bg-indigo-50 transition-colors"
              >
                Start Writing →
              </Link>
            </div>
          </aside>

          {/* Right Blog Grid Section */}
          <section className="lg:col-span-9 space-y-5" aria-label="Blog listing">
            {/* Category Heading & Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-indigo-100 rounded-2xl px-4 py-3 shadow-2xs">
              <h2 className="text-base font-bold text-slate-900">
                {selectedCategory === 'All' ? 'All Blogs' : selectedCategory}
              </h2>

              <div className="flex items-center gap-1.5 bg-[#F5F3FF] p-1 rounded-full border border-indigo-100">
                <button
                  type="button"
                  onClick={() => setSortBy('latest')}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'latest'
                      ? 'bg-white text-[#5B3DF5] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Latest
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('popular')}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'popular'
                      ? 'bg-white text-[#5B3DF5] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Most Liked
                </button>
              </div>
            </div>

            {isLoading ? (
              <Loader text="Loading blogs..." />
            ) : filteredBlogs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredBlogs.map((blog, idx) => (
                  <BlogCard
                    key={blog._id || blog.id}
                    blog={blog}
                    index={idx}
                    showCategoryBadge
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-indigo-100 bg-[#F7F6FF] py-14 px-6 text-center">
                <p className="text-slate-700 font-medium">
                  {sortBy === 'popular'
                    ? 'No liked blogs found for this category or search.'
                    : 'No blogs found for this category or search.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateParams({ category: 'All', q: '', sort: 'latest' })
                  }}
                  className="mt-3 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-xs cursor-pointer"
                >
                  Show All Blogs
                </button>
              </div>
            )}

            {/* Bottom Community Strip */}
            <div className="mt-8 rounded-2xl border border-indigo-100 bg-gradient-to-r from-[#F2EFFF] via-[#F6F4FF] to-[#EFEAFF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Want to explore more or publish your own article?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Join writers sharing practical insights every week on BlogSphere.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    updateParams({ category: 'All', q: '' })
                    window.scrollTo({ top: 0, behavior: 'auto' })
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-sm shadow-indigo-500/20 hover:shadow-md transition-all cursor-pointer"
                >
                  Browse All Topics
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default BlogList
