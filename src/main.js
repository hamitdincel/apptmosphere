import { createApp } from './app.js'
import './style.css'

const el = document.getElementById('app')
const { app, router } = createApp({ hydrate: el.hasChildNodes() })
router.isReady().then(() => app.mount(el))
