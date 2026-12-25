import { createApp } from 'vue'
import App from './App.vue'
import Icon from './components/Icon.vue'
import Cover from './components/Cover.vue'
import './style.css'
import './auth.css'

createApp(App).component('Icon', Icon).component('Cover', Cover).mount('#app')
