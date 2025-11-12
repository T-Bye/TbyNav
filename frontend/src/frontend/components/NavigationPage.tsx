import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Search,
  X,
  BookOpenText,
  ArrowRight,
  Menu,
  Navigation,
  StickyNote,
  GitBranch,
  Network,
  Settings,
  Briefcase,
  Palette,
  Wrench,
  Star,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './ui/sheet'
import { fetchNavigation, NavigationCategory, NavigationLink } from '../../shared/api/navigation'

const gradientPool = [
  'from-purple-400 to-purple-600',
  'from-pink-400 to-pink-600',
  'from-cyan-400 to-cyan-600',
  'from-indigo-400 to-indigo-600',
  'from-green-400 to-green-600',
  'from-orange-400 to-orange-600',
  'from-amber-400 to-amber-600',
  'from-red-400 to-red-600',
]

const categoryIcons = [Briefcase, Palette, Wrench, Star]
const features = [
  { id: 'navigation', icon: Navigation, label: '导航' },
  { id: 'notes', icon: StickyNote, label: '笔记' },
  { id: 'workflow', icon: GitBranch, label: '工作流' },
  { id: 'network', icon: Network, label: '知识网络' },
]

type BlogInfo = { title: string; description: string; url: string }
type FooterInfo = { text: string; link?: string | null }

export function NavigationPage() {
  const [categories, setCategories] = useState<NavigationCategory[]>([])
  const [blogInfo, setBlogInfo] = useState<BlogInfo>({
    title: '',
    description: '',
    url: '',
  })
  const [recordInfo, setRecordInfo] = useState<string | null>(null)
  const [footerInfo, setFooterInfo] = useState<FooterInfo>({
    text: '© 2024 TbyNav · MIT License',
    link: 'https://github.com/T-Bye/TbyNav',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<number | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [activeFeature, setActiveFeature] = useState('navigation')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchNavigation()
        setCategories(data.categories)
        setBlogInfo({
          title: data.blog.title,
          description: data.blog.description || '',
          url: data.blog.url || '#',
        })
        setRecordInfo(data.record_info || null)
        setFooterInfo({ text: data.footer.text, link: data.footer.link })
        setActiveTab(data.categories[0]?.id ?? null)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const activeCategory = useMemo(
    () => categories.find((cat) => cat.id === activeTab) ?? categories[0],
    [categories, activeTab]
  )

  const filteredItems = useMemo(() => {
    if (!activeCategory) return []
    if (!searchQuery.trim()) return activeCategory.links
    return activeCategory.links.filter(
      (item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.summary || '').toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [activeCategory, searchQuery])

  const handleOpenLink = (item: NavigationLink) => {
    if (item.url) {
      window.open(item.url, '_blank', 'noopener')
    }
    setSelectedItem(item.id)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 relative flex flex-col">
      <FeatureDrawer
        sheetOpen={sheetOpen}
        setSheetOpen={setSheetOpen}
        activeFeature={activeFeature}
        setActiveFeature={setActiveFeature}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10">
        <PageHeader
          blogInfo={blogInfo}
          loading={loading}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <TabSection
          categories={categories}
          activeCategory={activeCategory}
          loading={loading}
          filteredItems={filteredItems}
          onTabChange={setActiveTab}
          onOpenLink={handleOpenLink}
          selectedItem={selectedItem}
        />

        <FeatureOverlay
          activeFeature={activeFeature}
          onClose={() => setActiveFeature('navigation')}
        />
      </main>

      <PageFooter footerInfo={footerInfo} recordInfo={recordInfo} />
    </div>
  )
}

function FeatureDrawer({
  sheetOpen,
  setSheetOpen,
  activeFeature,
  setActiveFeature,
}: {
  sheetOpen: boolean
  setSheetOpen: (open: boolean) => void
  activeFeature: string
  setActiveFeature: (feature: string) => void
}) {
  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <motion.button
        initial={{ x: -100 }}
        animate={{ x: 0, rotate: sheetOpen ? 90 : 0 }}
        transition={{ delay: 0.2 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setSheetOpen(!sheetOpen)}
        className={`fixed left-6 top-6 z-50 w-14 h-14 rounded-[16px] shadow-xl flex items-center justify-center transition-all duration-300 ${
          sheetOpen
            ? 'bg-gradient-to-br from-purple-600 to-blue-600 shadow-purple-400/60 scale-105'
            : 'bg-gradient-to-br from-purple-500 to-blue-500 shadow-purple-300/50 hover:shadow-purple-400/60'
        }`}
      >
        <motion.div animate={{ rotate: sheetOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <X
            className={`w-7 h-7 text-white transition-opacity ${
              sheetOpen ? 'opacity-100' : 'opacity-0 absolute'
            }`}
          />
          <Menu
            className={`w-7 h-7 text-white transition-opacity ${
              sheetOpen ? 'opacity-0 absolute' : 'opacity-100'
            }`}
          />
        </motion.div>
      </motion.button>

      <SheetContent
        side="left"
        className="w-80 bg-gradient-to-br from-purple-500/95 via-blue-500/95 to-indigo-600/95 backdrop-blur-xl border-r-0 text-white shadow-2xl"
      >
        <SheetHeader className="border-b border-white/20 pb-6">
          <SheetTitle className="text-2xl flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
              <Palette className="w-6 h-6 text-white" />
            </div>
            TbyeNav
          </SheetTitle>
        </SheetHeader>

        <div className="mt-8 space-y-3">
          {features.map((feature, index) => (
            <motion.button
              key={feature.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03, x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setActiveFeature(feature.id)
                setSheetOpen(false)
              }}
              className={`w-full flex items-center gap-4 p-5 rounded-[20px] transition-all ${
                activeFeature === feature.id
                  ? 'bg-white/25 backdrop-blur-md text-white shadow-lg ring-2 ring-white/40'
                  : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white shadow-md'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-[14px] flex items-center justify-center transition-all ${
                  activeFeature === feature.id
                    ? 'bg-white/30 shadow-lg'
                    : 'bg-white/15 hover:bg-white/25'
                }`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg">{feature.label}</span>
              {activeFeature === feature.id && (
                <motion.div
                  layoutId="activeFeature"
                  className="ml-auto w-2 h-2 rounded-full bg-white"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function PageHeader({
  blogInfo,
  loading,
  searchQuery,
  setSearchQuery,
}: {
  blogInfo: BlogInfo
  loading: boolean
  searchQuery: string
  setSearchQuery: (value: string) => void
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 flex justify-center"
      >
        <motion.a
          href={blogInfo.url || '#'}
          target="_blank"
          rel="noopener"
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-center gap-3 px-12 py-4 rounded-[24px] bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xl shadow-purple-400/40 hover:shadow-2xl hover:shadow-purple-500/50 transition-all relative overflow-hidden group w-full max-w-l h-xl"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          />
          <BookOpenText className="w-6 h-6 relative z-10" />
          <span className="relative z-10">{blogInfo.title || '我的博客'}</span>
          <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
        </motion.a>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-10 relative max-w-l mx-auto"
      >
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
        <input
          type="text"
          placeholder="搜索应用和功能..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-16 pr-16 py-4 rounded-[24px] bg-white/90 backdrop-blur-sm border-2 border-gray-200/80 focus:border-purple-400 focus:bg-white focus:shadow-xl focus:shadow-purple-100/50 transition-all outline-none"
          disabled={loading}
        />
        {searchQuery && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </motion.button>
        )}
      </motion.div>
    </>
  )
}

function TabSection({
  categories,
  activeCategory,
  loading,
  filteredItems,
  onTabChange,
  onOpenLink,
  selectedItem,
}: {
  categories: NavigationCategory[]
  activeCategory?: NavigationCategory
  loading: boolean
  filteredItems: NavigationLink[]
  onTabChange: (id: number) => void
  onOpenLink: (item: NavigationLink) => void
  selectedItem: number | null
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mb-12"
    >
      <div className="category-tabs">
        {categories.map((category, index) => {
          const Icon = categoryIcons[index % categoryIcons.length]
          const isActive = activeCategory?.id === category.id
          return (
            <motion.button
              key={category.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onTabChange(category.id)}
              className={`relative px-6 py-3.5 rounded-[20px] transition-all duration-300 flex items-center gap-2.5 ${
                isActive
                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-xl shadow-purple-300/50'
                  : 'bg-white/80 text-gray-700 shadow-md hover:shadow-lg hover:bg-white'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-[20px]"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon
                className={`w-5 h-5 relative z-10 ${isActive ? 'text-white' : 'text-gray-600'}`}
              />
              <span className={`relative z-10 ${isActive ? 'text-white' : 'text-gray-700'}`}>
                {category.name}
              </span>
            </motion.button>
          )
        })}
      </div>

      <Tabs
        value={activeCategory ? activeCategory.id.toString() : ''}
        onValueChange={(val) => {
          const parsed = Number(val)
          if (!Number.isNaN(parsed)) {
            onTabChange(parsed)
          }
        }}
        className="w-full"
      >
        <TabsList className="hidden">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id.toString()} />
          ))}
        </TabsList>

        <TabsContent value={activeCategory?.id?.toString() || ''} className="mt-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="animate-pulse h-32 bg-white/60 rounded-[20px]" />
              ))}
            </div>
          ) : filteredItems.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -20 }}
                    transition={{
                      delay: index * 0.05,
                      type: 'spring',
                      stiffness: 200,
                      damping: 20,
                    }}
                    whileHover={{ scale: 1.03, y: -6 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onOpenLink(item)}
                    className="relative group cursor-pointer"
                  >
                    <div
                      className={`relative overflow-hidden rounded-[20px] p-4 min-h-[130px] bg-white/90 backdrop-blur-sm shadow-md shadow-gray-200/50 border border-gray-100/50 transition-all duration-300 ${
                        selectedItem === item.id
                          ? 'ring-2 ring-purple-400 ring-offset-2 shadow-lg'
                          : ''
                      }`}
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${
                          gradientPool[index % gradientPool.length]
                        } opacity-8 group-hover:opacity-15 transition-opacity duration-300`}
                      />
                      <div className="relative">
                        <motion.div
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.6 }}
                          className={`w-12 h-12 rounded-[16px] bg-gradient-to-br ${
                            gradientPool[index % gradientPool.length]
                          } flex items-center justify-center mb-2.5 shadow-md shadow-gray-300/50`}
                        >
                          {item.icon_url ? (
                            <img
                              src={item.icon_url}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <Star className="w-6 h-6 text-white" />
                          )}
                        </motion.div>
                        <p className="nav-card-title mb-1 text-gray-900">{item.title}</p>
                        <p className="nav-card-description text-gray-600 text-sm">
                          {item.summary || '点击访问'}
                        </p>
                      </div>
                      <motion.div
                        className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${
                          gradientPool[index % gradientPool.length]
                        } opacity-0 group-hover:opacity-100 transition-opacity rounded-b-[24px]`}
                      />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-24"
            >
              <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
                <Search className="w-12 h-12 text-gray-300" />
              </div>
              <p className="text-gray-600 mb-2">没有找到匹配的链接</p>
              <p className="text-gray-500">尝试使用其他关键词搜索</p>
            </motion.div>
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}

function FeatureOverlay({
  activeFeature,
  onClose,
}: {
  activeFeature: string
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      {activeFeature !== 'navigation' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 flex items-center justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white rounded-[32px] p-12 max-w-md mx-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-6">
              <Settings className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-center mb-4 text-gray-900">功能建设中</h3>
            <p className="text-center text-gray-600 mb-8">该功能正在开发中，敬请期待</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="w-full py-4 rounded-[20px] bg-gradient-to-r from-purple-600 to-blue-600 text-white"
            >
              返回导航
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function PageFooter({
  footerInfo,
  recordInfo,
}: {
  footerInfo: FooterInfo
  recordInfo: string | null
}) {
  return (
    <footer className="mt-auto py-8 border-t border-gray-200/50 bg-white/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col items-center gap-2.5 text-center"
        >
          <div className="flex flex-col items-center gap-2 text-xs text-gray-500">
            {footerInfo.link ? (
              <a
                href={footerInfo.link}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-purple-600 text-sm transition-colors"
              >
                {footerInfo.text}
              </a>
            ) : (
              <span>{footerInfo.text}</span>
            )}
            {recordInfo ? (
              <a
                href="https://beian.miit.gov.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-purple-500 transition-colors"
              >
                {recordInfo}
              </a>
            ) : null}
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
