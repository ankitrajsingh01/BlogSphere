import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import HeroIllustration from './HeroIllustration'
import BlogCard from './BlogCard'
import ViewAllButton from './ViewAllButton'
import Loader from './loader'
import { fetchBlogs, getStoredUser } from '../utils/api'

const Header = () => {
  const [blogs, setBlogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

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
          setBlogs(Array.isArray(apiBlogs) ? apiBlogs.slice(0, 6) : [])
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

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F2EFFF] via-[#F7F5FF] to-white">
        {/* Soft background decorative glows (radial-gradient avoids heavy GPU blur repaints) */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(199, 210, 254, 0.42) 0%, rgba(199, 210, 254, 0) 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-4 -right-10 w-[28rem] h-[28rem] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(233, 213, 255, 0.42) 0%, rgba(233, 213, 255, 0) 70%)",
          }}
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-14 md:pt-16 md:pb-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-6">
          {/* Left Content */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-slate-950 leading-[1.12] animate-fade-up">
              Share Your Ideas,
              <br />
              Read, Connect
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-md mx-auto lg:mx-0 leading-relaxed animate-fade-up delay-200">
              A modern blogging platform where you can write, share, and engage
              with a community.
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3.5 animate-fade-up delay-300">
              <Link
                to="/add-blog"
                onClick={handleStartWritingClick}
                className="px-7 py-3 text-[15px] font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200"
              >
                Start Writing
              </Link>

              <Link
                to="/explore"
                className="px-7 py-3 text-[15px] font-semibold text-slate-800 bg-white/90 border border-indigo-200 rounded-full shadow-xs hover:border-[#5B3DF5] hover:text-[#5B3DF5] hover:bg-white hover:-translate-y-0.5 transition-all duration-200"
              >
                Explore Blogs
              </Link>
            </div>
          </div>

          {/* Right Animated Illustration */}
          <div className="lg:col-span-6">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* Trending Blogs Section */}
      <section id="trending" className="max-w-6xl mx-auto px-5 sm:px-8 pt-4 pb-16">
        <div className="flex items-center justify-between mb-6 animate-fade-up delay-300">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Trending Blogs
          </h2>

          <ViewAllButton to="/explore" />
        </div>

        {isLoading ? (
          <Loader text="Loading trending blogs..." />
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, idx) => (
              <BlogCard
                key={blog._id || blog.id}
                blog={blog}
                index={idx}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-indigo-100 bg-[#F7F6FF] py-12 px-6 text-center">
            <p className="text-sm font-medium text-slate-600">
              No published blogs yet. Start writing to publish the first story!
            </p>
          </div>
        )}
      </section>
    </>
  )
}

export default Header
