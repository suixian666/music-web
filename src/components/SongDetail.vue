<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import gsap from 'gsap'
import { current, expanded, likes, like, reduced, audioError } from '../library'
import { comments } from '../comments'
import Turntable from './Turntable.vue'
import ReactionIcon from './ReactionIcon.vue'
import LyricSheet from './LyricSheet.vue'
import Comments from './Comments.vue'
defineProps({ running: Boolean, position: Number, seekable: Boolean })
defineEmits(['seek', 'scrub'])
const viewport = ref(null)
const stage = ref(null)
const deck = ref(null)
const discussion = ref(null)
let entrance

function scrollToSection(toComments) {
  viewport.value.scrollTo({
    top: toComments ? stage.value.offsetHeight : 0,
    behavior: reduced ? 'instant' : 'smooth',
  })
}
function updateScroll() {
  if (reduced) return
  const scroll = viewport.value.scrollTop
  const progress = Math.min(1, Math.max(0, scroll / stage.value.offsetHeight))
  deck.value.style.transform = 'translateY(' + progress * 62 + 'px) scale(' + (1 - progress * 0.24) + ')'
  if (scroll > 12 && !entrance) {
    entrance = gsap.from(
      discussion.value.querySelectorAll(
        '.discussion-heading, form, .sort-comments, article:nth-of-type(-n+6)',
      ),
      {
        opacity: 0,
        y: 24,
        duration: 0.56,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      },
    )
  }
}
watch(
  current,
  () => {
    entrance?.kill()
    entrance = null
    viewport.value.scrollTo({ top: 0, behavior: 'instant' })
    deck.value.style.transform = ''
  },
  { flush: 'post' },
)
onMounted(() => viewport.value.focus({ preventScroll: true }))
onBeforeUnmount(() => entrance?.kill())
</script>
<template>
  <section id="focus" aria-label="歌曲详情">
    <button id="collapse" title="收起详情" @click="expanded = false"><Icon name="down" /></button>
    <div class="detail-scroll" ref="viewport" tabindex="-1" @scroll.passive="updateScroll">
      <div class="song-stage" ref="stage">
        <div class="song-layout">
          <div ref="deck" class="deck">
            <Turntable
              :song="current"
              :time="position"
              :running="running"
              :seekable="seekable"
              @scrub="$emit('scrub', $event)"
              @seek="$emit('seek', $event)"
            />
            <div class="record-actions">
              <button :aria-pressed="likes.includes(current.id)" @click="like(current.id)">
                <ReactionIcon name="heart" :key="current.id" :on="likes.includes(current.id)" />{{
                  likes.includes(current.id) ? '已收藏' : '收藏'
                }}
              </button>
              <button @click="scrollToSection(true)">
                <Icon name="comment" /> 评论 {{ comments.length }}
              </button>
            </div>
          </div>
          <div id="trackinfo" :key="current.id">
            <h2 :title="current.title">{{ current.title }}</h2>
            <div class="credit">
              {{ current.artist
              }}<template v-if="current.album"><span>·</span>{{ current.album }}</template>
            </div>
            <div v-if="audioError" role="alert">音频加载失败</div>
            <LyricSheet
              v-if="current.lyrics?.length"
              :lines="current.lyrics"
              :time="position"
              :running="running"
              :seekable="seekable"
              @seek="$emit('seek', $event)"
            />
            <p v-else class="no-lyrics">{{ current.instrumental ? '纯音乐，请欣赏' : '暂无歌词' }}</p>
          </div>
        </div>
        <button class="to-comments" @click="scrollToSection(true)">
          下滑查看评论 <Icon name="down" />
        </button>
      </div>
      <div ref="discussion" :key="current.id" class="discussion">
        <Comments @top="scrollToSection(false)" />
      </div>
    </div>
  </section>
</template>
<style scoped>
#focus {
  position: fixed;
  inset: 0;
  z-index: 8;
  background: #fafafa;
  transition: padding-right 0.32s ease;
}
#focus.with-queue {
  padding-right: calc(var(--queue-width) + 26px);
}
.detail-scroll {
  height: calc(100% - var(--dock-space));
  overflow-y: auto;
  overscroll-behavior: contain;
  outline: none;
  scrollbar-width: thin;
  scrollbar-color: #dadada transparent;
  scrollbar-gutter: stable both-edges;
}
#collapse {
  position: absolute;
  left: 4.2vw;
  top: clamp(18px, 4.6vh, 60px);
  z-index: 3;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}
#collapse:hover {
  background: #00000006;
}
#collapse svg {
  width: 30px;
  height: 30px;
}
.song-stage {
  min-height: 100%;
  position: relative;
  display: grid;
  align-items: center;
  padding: clamp(44px, 6vh, 82px) 0 clamp(66px, 8vh, 100px);
  overflow: hidden;
}
.song-layout {
  width: min(80vw, 1250px, calc(100% - 62px));
  margin: 0 auto;
  display: grid;
  grid-template-columns: 46% minmax(0, 1fr);
  gap: clamp(92px, 10vw, 170px);
  transition: gap 0.32s ease;
  align-items: center;
}
.with-queue .song-layout {
  gap: clamp(48px, 5vw, 88px);
}
.deck {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  gap: clamp(12px, 2vh, 28px);
}
.record-actions {
  display: flex;
  gap: 14px;
}
.record-actions button {
  min-width: 106px;
  padding: 0 17px;
  gap: 8px;
  height: 38px;
  border-radius: 24px;
  border: 1px solid #dcdcdf;
  background: #ffffff94;
  font-size: 14px;
}
.record-actions svg {
  width: 18px;
  height: 18px;
}
.record-actions button:hover,
.record-actions button[aria-pressed='true'] {
  color: var(--accent);
  border-color: #e7b1b4;
  background: var(--soft);
}
.record-actions button[aria-pressed='true'] svg {
  fill: currentColor;
}
#trackinfo {
  animation: rise 0.5s ease-out;
  min-width: 0;
}
#trackinfo h2 {
  text-align: left;
  letter-spacing: 0.01em;
  font-size: clamp(32px, 3vw, 48px);
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.credit {
  color: #65656b;
  font-size: clamp(15px, 1.17vw, 18px);
  margin-top: 10px;
}
.credit span {
  margin: 0 12px;
}
.no-lyrics {
  color: var(--gray);
  margin: 4rem 0;
}
.to-comments {
  display: flex;
  position: absolute;
  bottom: clamp(8px, 1.8vh, 24px);
  left: 50%;
  transform: translateX(-50%);
  font-size: 14px;
  color: #66666b;
  padding: 6px 15px;
}
.to-comments svg {
  height: 18px;
  width: 18px;
  animation: hint 1.9s ease-in-out infinite;
}
.to-comments:hover {
  color: var(--accent);
}
@keyframes hint {
  50% {
    translate: 0 4px;
  }
}
.discussion {
  min-height: 100%;
  display: grid;
}
@media (max-height: 760px) {
  .deck {
    gap: 10px;
  }
  .song-stage {
    padding-top: 36px;
    padding-bottom: 58px;
  }
  .to-comments {
    bottom: 6px;
  }
}
</style>
