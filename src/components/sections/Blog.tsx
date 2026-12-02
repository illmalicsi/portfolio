import { FiBookOpen, FiChevronRight } from 'react-icons/fi'
import { soundFx } from '../../utils/sound'
import { hackathonBlogPosts } from '../../data/hackathonBlogData'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

interface BlogProps {
  onOpenPost: (postId: string) => void
}

/** Titles only. A post opens by sliding in from the right, like an iOS push. */
export default function Blog({ onOpenPost }: BlogProps) {
  return (
    <section id="blog" className="section">
      <div className="container-page">
        <SectionHeader
          title="Blog"
          subtitle={
            <>
              Notes on building, shipping and <span className="emph">learning.</span>
            </>
          }
          aside={
            <span>
              {hackathonBlogPosts.length} {hackathonBlogPosts.length === 1 ? 'post' : 'posts'}
            </span>
          }
        />

        <ul className="ios-group ios-sep [--sep-inset:4.15rem]">
          {hackathonBlogPosts.map((post, i) => (
            <Reveal as="li" key={post.id} delay={0.05 * i}>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  onOpenPost(post.id)
                }}
                className="ios-row ios-row-btn group gap-4 py-4"
              >
                <span className="ios-tile">
                  <FiBookOpen />
                </span>
                <span className="min-w-0 flex-1 text-[1.05rem] font-semibold leading-snug tracking-[-0.015em] transition-colors duration-300 group-hover:text-[var(--accent)] sm:text-[1.15rem]">
                  {post.title}
                </span>
                <FiChevronRight size={20} className="ios-chevron transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

