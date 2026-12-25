<script setup>
import ReactionIcon from './ReactionIcon.vue'
import { computed, ref, nextTick } from 'vue'
import { comments, sessionOnly, publish, removePost, vote } from '../comments'
import { current } from '../library'

defineEmits(['top'])
const text = ref('')
const recent = ref(false)
const replyTo = ref('')
const confirming = ref(null)
const input = ref(null)
const sorted = computed(() =>
  [...comments.value].sort(
    (a, b) =>
      (recent.value ? 0 : b.score - a.score) || Date.parse(b.createdAt) - Date.parse(a.createdAt),
  ),
)
function submit() {
  if (!text.value.trim()) return
  publish(text.value, replyTo.value)
  text.value = ''
  replyTo.value = ''
  recent.value = true
}
function confirmRemoval(item) {
  removePost(item)
  confirming.value = null
}
async function reply(name) {
  replyTo.value = name
  await nextTick()
  input.value.focus()
  input.value.scrollIntoView({ block: 'nearest' })
}
</script>
<template>
  <section id="comments" aria-label="歌曲评论">
    <div class="comments-inner">
      <div class="discussion-heading">
        <h2>
          评论<span>{{ comments.length }}</span>
        </h2>
        <button @click="$emit('top')"><Icon name="up" />返回歌词</button>
      </div>
      <form @submit.prevent="submit">
        <button v-if="replyTo" class="replying" type="button" title="取消回复" @click="replyTo = ''">
          回复 {{ replyTo }} <Icon name="close" />
        </button>
        <textarea
          ref="input"
          v-model="text"
          :placeholder="'聊聊你听到《' + current.title + '》时的感受…'"
          maxlength="300"
          aria-label="写评论"
          @keydown.ctrl.enter.prevent="submit"
        ></textarea>
        <div class="publish-row">
          <span>{{ sessionOnly ? '存储不可用，评论仅在本次会话中可见' : '评论仅保存在此浏览器' }}</span>
          <span>{{ text.length }} / 300</span>
          <button type="submit" class="primary" :disabled="!text.trim()">
            {{ replyTo ? '发布回复' : '发布评论' }}
          </button>
        </div>
      </form>
      <div class="sort-comments">
        <button :aria-pressed="!recent" @click="recent = false">热门</button>
        <button :aria-pressed="recent" @click="recent = true">最新</button>
      </div>
      <article v-for="item in sorted" :key="item.key" class="comment">
        <Cover v-if="item.avatar" :src="item.avatar" /><span v-else class="initial">{{
          item.author.slice(0, 1)
        }}</span>
        <div class="message">
          <strong>{{ item.author }}</strong>
          <time>{{ new Date(item.createdAt).toLocaleDateString('zh-CN') }}</time>
          <p>
            <span v-if="item.replyTo">回复 @{{ item.replyTo }}　</span>{{ item.body }}
          </p>
          <div class="comment-actions">
            <button
              :aria-pressed="item.liked"
              :title="item.liked ? '取消点赞' : '点赞'"
              @click="vote(item.key)"
            >
              <ReactionIcon name="thumb" :on="item.liked" />{{ item.score }}
            </button>
            <button v-if="!item.mine" @click="reply(item.author)">回复</button>
            <template v-else-if="confirming === item.id">
              <button @click="confirmRemoval(item)">确认删除</button>
              <button @click="confirming = null">取消</button>
            </template>
            <button v-else @click="confirming = item.id">删除</button>
          </div>
        </div>
      </article>
      <p v-if="!comments.length" class="empty">还没有评论，来写下第一条吧。</p>
    </div>
  </section>
</template>
<style scoped>
#comments {
  min-height: 100%;
  background: white;
  border-top: 1px solid #ebebeb;
  padding: clamp(36px, 6vh, 78px) 0 76px;
}
.comments-inner {
  width: min(72%, 930px);
  margin: auto;
}
.discussion-heading,
.sort-comments,
.publish-row,
.comment-actions {
  display: flex;
  align-items: center;
}
.discussion-heading {
  justify-content: space-between;
  margin-bottom: 24px;
}
h2 {
  letter-spacing: 0;
  font-size: 27px;
}
h2 span {
  font-size: 16px;
  font-weight: 400;
  vertical-align: super;
  margin-left: 9px;
  color: var(--gray);
}
button {
  font-size: 14px;
}
button:not(.primary) {
  color: var(--gray);
}
button:not(.primary):hover,
button[aria-pressed='true'],
.message p span {
  color: var(--accent);
}
.discussion-heading svg {
  width: 18px;
}
form {
  border: 1px solid #dedede;
  border-radius: 12px;
  padding: 16px 19px 13px;
}
form:focus-within {
  border-color: #969696;
}
textarea {
  width: 100%;
  resize: vertical;
  border: none;
  min-height: 65px;
  font: inherit;
  outline: 0;
  display: block;
  color: inherit;
}
textarea::placeholder {
  color: #878789;
}
.replying {
  margin-bottom: 10px;
}
.replying svg,
.comment-actions svg {
  width: 16px;
  height: 16px;
}
.publish-row {
  font-size: 13px;
  gap: 16px;
  color: #727276;
}
.publish-row span:first-child {
  margin-right: auto;
}
.publish-row .primary {
  height: 34px;
  border-radius: 18px;
}
.sort-comments {
  margin-top: 32px;
  gap: 24px;
  border-bottom: 1px solid #eee;
}
.sort-comments button {
  font-size: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid transparent;
}
.sort-comments button[aria-pressed='true'] {
  font-weight: 600;
  border-color: currentColor;
}
.comment {
  display: flex;
  gap: 16px;
  padding: 23px 0;
  border-bottom: 1px solid #eee;
}
.comment .art,
.initial {
  width: 43px;
  height: 43px;
  border-radius: 50%;
  flex: none;
}
.initial {
  background: var(--soft);
  color: var(--accent);
  display: grid;
  place-items: center;
}
.message {
  min-width: 0;
}
.message time {
  font-size: 12px;
  color: var(--gray);
  margin-left: 14px;
}
.message p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.8;
  margin: 7px 0 12px;
}
.comment-actions {
  gap: 22px;
}
.comment-actions button {
  font-size: 13px;
}
</style>
