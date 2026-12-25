import { reactive } from 'vue'
import gsap from 'gsap'

export const authCurtainState = reactive({ active: false })

let curtainElement = null
let curtainInner = null
let activeTween = null

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function lockScroll() {
  document.body.classList.add('auth-curtain-open')
}

function unlockScroll() {
  document.body.classList.remove('auth-curtain-open')
}

export function registerAuthCurtain(element, inner) {
  curtainElement = element
  curtainInner = inner || null
}

export function resetAuthCurtain() {
  activeTween?.kill()
  activeTween = null
  authCurtainState.active = false
  unlockScroll()
  if (curtainElement) {
    gsap.set(curtainElement, { clearProps: 'clipPath' })
  }
  if (curtainInner) {
    gsap.set(curtainInner, { clearProps: 'transform,opacity' })
  }
}

/**
 * 登录成功后，红幕从屏幕左下角开始，以圆形波前向右下角铺满整个视口。
 */
export function coverAuthScreen() {
  const element = curtainElement
  if (!element || prefersReducedMotion()) return Promise.resolve(false)

  activeTween?.kill()
  authCurtainState.active = true
  lockScroll()

  const radius = Math.hypot(window.innerWidth, window.innerHeight) + 96
  gsap.set(element, { clipPath: 'circle(0px at 0px 100%)' })
  if (curtainInner) {
    gsap.set(curtainInner, { transformOrigin: '0% 100%', scale: 0.86, opacity: 1 })
  }

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        activeTween = null
        resolve(true)
      },
    })
    tl.to(
      element,
      { clipPath: `circle(${radius}px at 0px 100%)`, duration: 1.02, ease: 'power3.inOut' },
      0,
    )
    if (curtainInner) {
      tl.to(curtainInner, { scale: 1, duration: 1.02, ease: 'power3.inOut' }, 0)
    }
    activeTween = tl
  })
}

/**
 * 新页面渲染完成后，红幕沿着进入时的同一个圆心收拢，缩回左下角露出首页。
 */
export async function revealAuthScreen() {
  const element = curtainElement
  if (!element) return

  activeTween?.kill()
  if (prefersReducedMotion()) {
    resetAuthCurtain()
    return
  }

  const radius = Math.hypot(window.innerWidth, window.innerHeight) + 96
  gsap.set(element, { clipPath: `circle(${radius}px at 0px 100%)` })
  if (curtainInner) {
    gsap.set(curtainInner, { transformOrigin: '0% 100%', scale: 1 })
  }

  await new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        activeTween = null
        resolve()
      },
    })
    tl.to(
      element,
      { clipPath: 'circle(0px at 0px 100%)', duration: 0.72, ease: 'power3.inOut' },
      0,
    )
    if (curtainInner) {
      tl.to(curtainInner, { scale: 0.06, duration: 0.72, ease: 'power3.inOut' }, 0)
    }
    activeTween = tl
  })

  authCurtainState.active = false
  unlockScroll()
  gsap.set(element, { clearProps: 'clipPath' })
  if (curtainInner) {
    gsap.set(curtainInner, { clearProps: 'transform,opacity' })
  }
}
