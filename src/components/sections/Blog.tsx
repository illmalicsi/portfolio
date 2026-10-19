import { FiArrowUpRight } from 'react-icons/fi'
import { soundFx } from '../../utils/sound'
import { hackathonBlogPosts } from '../../data/hackathonBlogData'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

interface BlogProps {
  onOpenPost: (postId: string) => void
}

export default function Blog({ onOpenPost }: BlogProps) {
  return (
    <section id="blog" className="section">
      <div className="container-page">
        <SectionHeader
          index="04"
          label="Blog"
          title="Notes on building, shipping and learning."
          aside={
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {String(hackathonBlogPosts.length).padStart(2, '0')} {hackathonBlogPosts.length === 1 ? 'post' : 'posts'}
            </span>
          }
        />

        <ul className="border-t border-hairline">
          {hackathonBlogPosts.map((post, i) => (
            <Reveal as="li" key={post.id} delay={0.04 * i}>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  onOpenPost(post.id)
                }}
                className="group grid w-full grid-cols-12 items-center gap-x-4 gap-y-2 border-b border-hairline py-5 text-left cursor-pointer"
              >
                <span className="col-span-12 font-mono text-xs text-[var(--text-subtle)] md:col-span-2">{post.displayDate}</span>
                <span className="col-span-10 text-[15px] font-medium tracking-tight transition-colors group-hover:text-[var(--accent)] md:col-span-6">
                  {post.title}
                </span>
                <span className="col-span-2 flex justify-end md:order-last md:col-span-1">
                  <FiArrowUpRight
                    size={15}
                    className="text-[var(--text-subtle)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                  />
                </span>
                <span className="col-span-12 flex items-center gap-3 md:col-span-3 md:justify-end">
                  <span className="chip">{post.tags[0]}</span>
                  <span className="font-mono text-xs text-[var(--text-subtle)]">{post.readTime}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
