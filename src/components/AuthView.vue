<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { error as catalogError, go, page, ready as catalogReady, reduced } from '../library'
import { coverAuthScreen, revealAuthScreen } from '../auth-curtain'
import LoginForm from './LoginForm.vue'
import RegisterForm from './RegisterForm.vue'

const props = defineProps({
  mode: { type: String, default: 'login' },
})

const root = ref(null)
const notice = ref('')
const prefilledUsername = ref('')
const isLogin = computed(() => props.mode !== 'register')
const brandTrigger = ref(null)
const canAnimate = !reduced
const formStage = ref(null)
const transitioning = ref(false)
const transitionDirection = ref('forward')

let motionContext = null
let formTimeline = null
let burstTl = null

function focusTitle() {
  root.value?.querySelector('.auth-title')?.focus({ preventScroll: true })
}

function clearNotes(host) {
  host?.querySelectorAll('.auth-note-particle').forEach((node) => node.remove())
}

function initArtMotion() {
  if (!canAnimate || !root.value) return

  motionContext = gsap.context(() => {
    const chars = Array.from(root.value.querySelectorAll('.auth-art-char'))
    const last = chars.pop()
    const entry = Math.min(180, window.innerWidth * 0.14)
    const drop = Math.min(200, window.innerHeight * 0.22)

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    if (chars.length) {
      tl.from(chars, {
        x: -entry,
        rotation: -8,
        opacity: 0,
        duration: 0.78,
        stagger: 0.12,
      })
    }
    if (last) {
      tl.from(
        last,
        {
          y: -drop,
          rotation: 12,
          scale: 0.78,
          opacity: 0,
          duration: 0.92,
          ease: 'back.out(1.7)',
        },
        chars.length ? '-=0.34' : 0,
      )
    }
    tl.from(
      '.auth-art-sub, .auth-art-hint',
      { y: 16, opacity: 0, duration: 0.62, stagger: 0.09, ease: 'power2.out' },
      '-=0.30',
    )
  }, root.value)
}

function burstNotes(event) {
  const host = brandTrigger.value
  if (!canAnimate || !host) return

  const rect = host.getBoundingClientRect()
  const fromKeyboard = !event?.clientX && !event?.clientY
  const originX = fromKeyboard ? rect.width / 2 : event.clientX - rect.left
  const originY = fromKeyboard ? rect.height / 2 : event.clientY - rect.top
  const glyphs = ['♪', '♫', '♩', '♬']
  const count = 12

  burstTl?.kill()
  clearNotes(host)

  burstTl = gsap.timeline()
  for (let i = 0; i < count; i += 1) {
    const note = document.createElement('span')
    note.className = 'auth-note-particle'
    note.textContent = glyphs[i % glyphs.length]
    note.setAttribute('aria-hidden', 'true')
    host.appendChild(note)

    const angle = (Math.PI * 2 * i) / count + gsap.utils.random(-0.26, 0.26)
    const distance = gsap.utils.random(70, 168)
    const drift = gsap.utils.random(-26, 18)

    burstTl.fromTo(
      note,
      { x: originX, y: originY, scale: 0.18, opacity: 0, rotation: 0 },
      {
        x: originX + Math.cos(angle) * distance,
        y: originY + Math.sin(angle) * distance + drift,
        scale: gsap.utils.random(0.85, 1.35),
        opacity: 1,
        rotation: gsap.utils.random(-70, 70),
        duration: gsap.utils.random(0.62, 0.96),
        ease: 'power2.out',
        onComplete: () => note.remove(),
      },
      i * 0.012,
    )
  }
}

function onFormLeave(el, done) {
  const host = formStage.value
  if (!canAnimate) {
    done()
    return
  }

  if (host) {
    host.style.height = `${host.offsetHeight}px`
    host.style.pointerEvents = 'none'
  }

  const direction = transitionDirection.value === 'forward' ? -1 : 1
  formTimeline?.kill()
  formTimeline = gsap.to(el, {
    x: direction * 28,
    opacity: 0,
    duration: 0.24,
    ease: 'power2.in',
    onComplete: () => {
      formTimeline = null
      done()
    },
  })
}

function onFormEnter(el, done) {
  const host = formStage.value
  if (!host) {
    transitioning.value = false
    done()
    return
  }

  if (!canAnimate) {
    host.style.pointerEvents = ''
    transitioning.value = false
    focusTitle()
    done()
    return
  }

  const fromX = transitionDirection.value === 'forward' ? 28 : -28
  const targetHeight = el.offsetHeight

  formTimeline?.kill()
  formTimeline = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => {
      formTimeline = null
      gsap.set(el, { clearProps: 'transform' })
      gsap.set(el.children, { clearProps: 'opacity,transform' })
      host.style.height = ''
      host.style.pointerEvents = ''
      transitioning.value = false
      focusTitle()
      done()
    },
  })
  formTimeline
    .set(el, { x: fromX })
    .set(el.children, { opacity: 0, y: 12 })
    .to(host, { height: targetHeight, duration: 0.5, ease: 'power2.inOut' }, 0)
    .to(el, { x: 0, duration: 0.5, ease: 'power3.out' }, 0)
    .to(el.children, { opacity: 1, y: 0, duration: 0.38, stagger: 0.055, ease: 'power2.out' }, 0.04)
}

watch(
  () => props.mode,
  (mode, previous) => {
    document.title = mode === 'register' ? '注册 · 音乐馆' : '登录 · 音乐馆'
    if (previous !== undefined) {
      transitionDirection.value = mode === 'register' ? 'forward' : 'back'
      transitioning.value = true
    }
    if (mode === 'register') {
      notice.value = ''
      prefilledUsername.value = ''
    }
  },
  { immediate: true },
)

async function ensureLogotypeFont() {
  if (typeof document === 'undefined' || !document.fonts) return
  try {
    const loaded = document.fonts.load('1em MusicLogotype', '音乐馆').catch(() => {})
    await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 600))])
  } catch {
    /* 字体加载失败时按回退字体渲染 */
  }
}

onMounted(async () => {
  focusTitle()
  await ensureLogotypeFont()
  initArtMotion()
})

onBeforeUnmount(() => {
  document.title = '音乐馆'
  formTimeline?.kill()
  burstTl?.kill()
  clearNotes(brandTrigger.value)
  motionContext?.revert()
  formTimeline = null
  burstTl = null
  motionContext = null
  if (formStage.value) {
    formStage.value.style.height = ''
    formStage.value.style.pointerEvents = ''
  }
})

function openRegister() {
  if (transitioning.value) return
  notice.value = ''
  prefilledUsername.value = ''
  transitioning.value = true
  go('register')
}

function openLogin() {
  if (transitioning.value) return
  notice.value = ''
  prefilledUsername.value = ''
  transitioning.value = true
  go('login')
}

function onRegistered(username) {
  if (transitioning.value) return
  prefilledUsername.value = username
  notice.value = '账号已创建，请登录。'
  transitioning.value = true
  go('login')
}

async function onAuthenticated() {
  if (!canAnimate) {
    go('home')
    return
  }

  const covered = await coverAuthScreen()
  go('home')
  if (!covered) return

  try {
    await waitForEntry()
  } finally {
    await revealAuthScreen()
  }
}

async function waitForEntry() {
  const start = performance.now()
  while (performance.now() - start < 1600) {
    if (page.value === 'home' && (catalogReady.value || catalogError.value)) break
    await new Promise((resolve) => setTimeout(resolve, 16))
  }
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}
</script>

<template>
  <div ref="root" class="auth-shell">
    <aside class="auth-art" aria-label="音乐馆">
      <h1 class="auth-art-title">
        <button
          ref="brandTrigger"
          class="auth-art-trigger"
          type="button"
          :disabled="!canAnimate"
          :title="canAnimate ? '点击文字，放出音符' : '已根据系统设置停用动画'"
          @click="burstNotes"
        >
          <span class="auth-art-char">音</span>
          <span class="auth-art-char">乐</span>
          <span class="auth-art-char auth-art-char--last">馆</span>
        </button>
      </h1>
      <p class="auth-art-sub">把喜欢的声音，留在自己的唱片架上。</p>
      <p class="auth-art-hint" aria-hidden="true">
        <span class="auth-art-hint__mark">♪</span>
        点击文字，放出音符
      </p>
    </aside>

    <main class="auth-main">
      <div class="auth-main-head">
        <a class="auth-back" href="#home" @click.prevent="go('home')">
          <Icon name="left" />
          <span>返回音乐馆</span>
        </a>
      </div>

      <div class="auth-content">
        <div ref="formStage" class="auth-form-stage" :aria-busy="transitioning">
          <Transition :css="false" mode="out-in" @enter="onFormEnter" @leave="onFormLeave">
            <LoginForm
              v-if="isLogin"
              key="login"
              :initial-username="prefilledUsername"
              :notice="notice"
              @authenticated="onAuthenticated"
              @register="openRegister"
            />
            <RegisterForm v-else key="register" @registered="onRegistered" @login="openLogin" />
          </Transition>
        </div>
      </div>
    </main>
  </div>
</template>
