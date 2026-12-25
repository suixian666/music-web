<script setup>
import { nextTick, reactive, ref, watch } from 'vue'
import { login } from '../auth'
import { ApiError } from '../services/http'

const props = defineProps({
  initialUsername: { type: String, default: '' },
  notice: { type: String, default: '' },
})
const emit = defineEmits(['authenticated', 'register'])

const form = reactive({
  username: props.initialUsername || '',
  password: '',
})
const errors = reactive({
  username: '',
  password: '',
})
const formError = ref('')
const submitting = ref(false)
const showPassword = ref(false)
const usernameInput = ref(null)
const passwordInput = ref(null)
const errorBox = ref(null)

watch(
  () => props.initialUsername,
  (value) => {
    if (value) form.username = value
  },
)

function clearError(field) {
  errors[field] = ''
  formError.value = ''
}

function validateField(field) {
  let message = ''

  if (field === 'username') {
    if (!form.username.trim()) message = '请输入用户名'
  } else if (field === 'password') {
    if (!form.password) message = '请输入密码'
  }

  errors[field] = message
  return !message
}

function validateForm() {
  const usernameValid = validateField('username')
  const passwordValid = validateField('password')

  if (usernameValid && passwordValid) return null
  return usernameValid ? 'password' : 'username'
}

function onUsernameBlur() {
  form.username = form.username.trim()
  validateField('username')
}

async function submit() {
  if (submitting.value) return

  formError.value = ''
  const firstInvalid = validateForm()
  if (firstInvalid) {
    await nextTick()
    ;(firstInvalid === 'username' ? usernameInput : passwordInput).value?.focus()
    return
  }

  submitting.value = true
  let loginSucceeded = false
  try {
    await login({
      username: form.username.trim(),
      password: form.password,
    })
    loginSucceeded = true
    emit('authenticated')
  } catch (error) {
    formError.value = error instanceof ApiError ? error.message : '登录失败，请稍后重试'
    await nextTick()
    errorBox.value?.focus()
  } finally {
    // 登录成功后由全屏红幕接管，按钮保持加载态直到页面切换完成
    if (!loginSucceeded) submitting.value = false
  }
}
</script>

<template>
  <form class="auth-form" novalidate :aria-busy="submitting" @submit.prevent="submit">
    <h1 id="login-title" class="auth-title" tabindex="-1">登录音乐馆</h1>
    <p class="auth-lede">用你的用户名和密码，继续收听。</p>

    <p v-if="props.notice" class="auth-success" role="status">{{ props.notice }}</p>
    <p v-if="formError" ref="errorBox" class="auth-alert" role="alert" tabindex="-1">
      <Icon name="alert" />
      <span>{{ formError }}</span>
    </p>

    <div class="auth-field">
      <label for="login-username">用户名</label>
      <input
        id="login-username"
        ref="usernameInput"
        v-model="form.username"
        class="auth-input"
        name="username"
        type="text"
        autocomplete="username"
        autocapitalize="none"
        spellcheck="false"
        placeholder="请输入用户名"
        :aria-invalid="Boolean(errors.username)"
        :aria-describedby="errors.username ? 'login-username-error' : undefined"
        @blur="onUsernameBlur"
        @input="clearError('username')"
      />
      <p v-if="errors.username" id="login-username-error" class="auth-error">
        {{ errors.username }}
      </p>
    </div>

    <div class="auth-field">
      <div class="auth-label-row">
        <label for="login-password">密码</label>
        <button
          class="auth-password-toggle"
          type="button"
          :aria-pressed="showPassword"
          :aria-label="showPassword ? '隐藏密码' : '显示密码'"
          @click="showPassword = !showPassword"
        >
          {{ showPassword ? '隐藏' : '显示' }}
        </button>
      </div>
      <input
        id="login-password"
        ref="passwordInput"
        v-model="form.password"
        class="auth-input"
        name="password"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="current-password"
        placeholder="请输入密码"
        :aria-invalid="Boolean(errors.password)"
        :aria-describedby="errors.password ? 'login-password-error' : undefined"
        @blur="validateField('password')"
        @input="clearError('password')"
      />
      <p v-if="errors.password" id="login-password-error" class="auth-error">
        {{ errors.password }}
      </p>
    </div>

    <button class="auth-submit" type="submit" :disabled="submitting">
      <span v-if="submitting" class="auth-spinner" aria-hidden="true"></span>
      {{ submitting ? '正在登录…' : '登录' }}
    </button>

    <p class="auth-switch">
      还没有账号？
      <button class="auth-link" type="button" @click="emit('register')">创建账号</button>
    </p>
  </form>
</template>
