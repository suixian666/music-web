<script setup>
import { nextTick, reactive, ref } from 'vue'
import { register } from '../auth'
import { ApiError } from '../services/http'

const emit = defineEmits(['registered', 'login'])

const form = reactive({
  username: '',
  nickname: '',
  password: '',
  confirmPassword: '',
})
const errors = reactive({
  username: '',
  nickname: '',
  password: '',
  confirmPassword: '',
})
const formError = ref('')
const submitting = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const usernameInput = ref(null)
const nicknameInput = ref(null)
const passwordInput = ref(null)
const confirmPasswordInput = ref(null)
const errorBox = ref(null)

const USERNAME_PATTERN = /^[A-Za-z0-9_]{4,30}$/
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/
const FIELD_ORDER = ['username', 'nickname', 'password', 'confirmPassword']

function clearError(field) {
  errors[field] = ''
  formError.value = ''
}

function validateField(field) {
  let message = ''

  if (field === 'username') {
    const value = form.username.trim()
    if (!value) message = '请输入用户名'
    else if (!USERNAME_PATTERN.test(value)) message = '用户名需为 4–30 位字母、数字或下划线'
  } else if (field === 'nickname') {
    const value = form.nickname.trim()
    if (!value) message = '请输入昵称'
    else if (value.length > 30) message = '昵称不能超过 30 个字符'
  } else if (field === 'password') {
    if (!form.password) message = '请输入密码'
    else if (!PASSWORD_PATTERN.test(form.password)) message = '密码需为 8–64 位，且同时包含字母和数字'
  } else if (field === 'confirmPassword') {
    if (!form.confirmPassword) message = '请再次输入密码'
    else if (form.confirmPassword !== form.password) message = '两次输入的密码不一致'
  }

  errors[field] = message
  return !message
}

function validateForm() {
  let firstInvalid = null
  for (const field of FIELD_ORDER) {
    if (!validateField(field) && !firstInvalid) firstInvalid = field
  }
  return firstInvalid
}

function focusField(field) {
  const inputs = {
    username: usernameInput,
    nickname: nicknameInput,
    password: passwordInput,
    confirmPassword: confirmPasswordInput,
  }
  inputs[field].value?.focus()
}

function describedBy(field, hintId) {
  const ids = []
  if (hintId) ids.push(hintId)
  if (errors[field]) ids.push(`register-${field}-error`)
  return ids.join(' ') || undefined
}

function onUsernameBlur() {
  form.username = form.username.trim()
  validateField('username')
}

function onNicknameBlur() {
  form.nickname = form.nickname.trim()
  validateField('nickname')
}

function onPasswordInput() {
  clearError('password')
  if (form.confirmPassword) errors.confirmPassword = ''
}

async function submit() {
  if (submitting.value) return

  formError.value = ''
  const firstInvalid = validateForm()
  if (firstInvalid) {
    await nextTick()
    focusField(firstInvalid)
    return
  }

  submitting.value = true
  try {
    await register({
      username: form.username.trim(),
      nickname: form.nickname.trim(),
      password: form.password,
    })
    emit('registered', form.username.trim())
  } catch (error) {
    if (error instanceof ApiError && error.code === 40901) {
      errors.username = error.message || '用户名已存在'
      await nextTick()
      focusField('username')
    } else {
      formError.value = error instanceof ApiError ? error.message : '注册失败，请稍后重试'
      await nextTick()
      errorBox.value?.focus()
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="auth-form" novalidate :aria-busy="submitting" @submit.prevent="submit">
    <h1 id="register-title" class="auth-title" tabindex="-1">创建音乐馆账号</h1>
    <p class="auth-lede">设置用户名和密码，加入音乐馆。</p>

    <p v-if="formError" ref="errorBox" class="auth-alert" role="alert" tabindex="-1">
      <Icon name="alert" />
      <span>{{ formError }}</span>
    </p>

    <div class="auth-field">
      <label for="register-username">用户名</label>
      <input
        id="register-username"
        ref="usernameInput"
        v-model="form.username"
        class="auth-input"
        name="username"
        type="text"
        autocomplete="username"
        autocapitalize="none"
        spellcheck="false"
        placeholder="字母、数字或下划线"
        :aria-describedby="describedBy('username', 'register-username-hint')"
        :aria-invalid="Boolean(errors.username)"
        @blur="onUsernameBlur"
        @input="clearError('username')"
      />
      <p id="register-username-hint" class="auth-hint">4–30 位字母、数字或下划线</p>
      <p v-if="errors.username" id="register-username-error" class="auth-error">
        {{ errors.username }}
      </p>
    </div>

    <div class="auth-field">
      <label for="register-nickname">昵称</label>
      <input
        id="register-nickname"
        ref="nicknameInput"
        v-model="form.nickname"
        class="auth-input"
        name="nickname"
        type="text"
        autocomplete="nickname"
        placeholder="例如：九霖"
        :aria-describedby="describedBy('nickname')"
        :aria-invalid="Boolean(errors.nickname)"
        @blur="onNicknameBlur"
        @input="clearError('nickname')"
      />
      <p v-if="errors.nickname" id="register-nickname-error" class="auth-error">
        {{ errors.nickname }}
      </p>
    </div>

    <div class="auth-field">
      <div class="auth-label-row">
        <label for="register-password">密码</label>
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
        id="register-password"
        ref="passwordInput"
        v-model="form.password"
        class="auth-input"
        name="password"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="new-password"
        placeholder="至少 8 位，包含字母和数字"
        :aria-describedby="describedBy('password', 'register-password-hint')"
        :aria-invalid="Boolean(errors.password)"
        @blur="validateField('password')"
        @input="onPasswordInput"
      />
      <p id="register-password-hint" class="auth-hint">8–64 位，至少包含字母和数字</p>
      <p v-if="errors.password" id="register-password-error" class="auth-error">
        {{ errors.password }}
      </p>
    </div>

    <div class="auth-field">
      <div class="auth-label-row">
        <label for="register-confirm-password">确认密码</label>
        <button
          class="auth-password-toggle"
          type="button"
          :aria-pressed="showConfirmPassword"
          :aria-label="showConfirmPassword ? '隐藏确认密码' : '显示确认密码'"
          @click="showConfirmPassword = !showConfirmPassword"
        >
          {{ showConfirmPassword ? '隐藏' : '显示' }}
        </button>
      </div>
      <input
        id="register-confirm-password"
        ref="confirmPasswordInput"
        v-model="form.confirmPassword"
        class="auth-input"
        name="confirmPassword"
        :type="showConfirmPassword ? 'text' : 'password'"
        autocomplete="new-password"
        placeholder="再次输入密码"
        :aria-describedby="describedBy('confirmPassword')"
        :aria-invalid="Boolean(errors.confirmPassword)"
        @blur="validateField('confirmPassword')"
        @input="clearError('confirmPassword')"
      />
      <p v-if="errors.confirmPassword" id="register-confirm-password-error" class="auth-error">
        {{ errors.confirmPassword }}
      </p>
    </div>

    <button class="auth-submit" type="submit" :disabled="submitting">
      <span v-if="submitting" class="auth-spinner" aria-hidden="true"></span>
      {{ submitting ? '正在创建账号…' : '创建账号' }}
    </button>

    <p class="auth-switch">
      已有账号？
      <button class="auth-link" type="button" @click="emit('login')">去登录</button>
    </p>
  </form>
</template>
