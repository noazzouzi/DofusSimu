// Vue en direct : diffuse l'image du navigateur piloté et lui transmet la souris et le clavier de l'utilisateur.
import { setTimeout as sleep } from 'node:timers/promises'

export const VIEWPORT = { width: 1280, height: 800 }

export class LiveView {
  #session = null
  #page = null
  #inputs = Promise.resolve()

  constructor(onFrame) {
    this.onFrame = onFrame
    this.lastFrame = null
  }

  async attach(page) {
    if (this.#page === page) return
    this.#page = page
    await this.#session?.detach().catch(() => {})
    const session = await page.context().newCDPSession(page)
    this.#session = session
    session.on('Page.screencastFrame', ({ data, sessionId }) => {
      session.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
      if (this.#session !== session) return
      this.lastFrame = Buffer.from(data, 'base64')
      this.onFrame(this.lastFrame)
    })
    // Un onglet qui vient de naître refuse la diffusion quelques instants (« Not attached to an active page »).
    for (let attempt = 1; this.#session === session && !page.isClosed(); attempt++) {
      try {
        return await session.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: VIEWPORT.width, maxHeight: VIEWPORT.height })
      } catch (error) {
        if (attempt === 20) throw error
        await sleep(150)
      }
    }
  }

  /** Les gestes sont joués un par un, dans l'ordre. x et y vont de 0 à 1. */
  input(event) {
    this.#inputs = this.#inputs.then(() => this.#play(event)).catch(() => {})
    return this.#inputs
  }

  async #play(event) {
    const page = this.#page
    if (!page || page.isClosed()) return
    const at = (value, size) => Math.max(0, Math.min(1, Number(value) || 0)) * size
    const x = at(event.x, VIEWPORT.width)
    const y = at(event.y, VIEWPORT.height)
    switch (event.kind) {
      case 'move': return page.mouse.move(x, y)
      case 'down': await page.mouse.move(x, y); return page.mouse.down()
      case 'up': await page.mouse.move(x, y); return page.mouse.up()
      case 'wheel':
        await page.mouse.move(x, y)
        return page.mouse.wheel(0, Math.max(-2000, Math.min(2000, Number(event.dy) || 0)))
      case 'text': return page.keyboard.insertText(String(event.text ?? '').slice(0, 1000))
      case 'key': {
        const key = String(event.key ?? '')
        if (/^[\x20-\x7e]$/.test(key)) return page.keyboard.press(event.ctrl ? `ControlOrMeta+${key}` : key === '+' ? 'Shift+=' : key)
        if (/^(Enter|Tab|Backspace|Delete|Escape|Home|End|PageUp|PageDown|Arrow(Up|Down|Left|Right))$/.test(key)) {
          return page.keyboard.press(event.shift ? `Shift+${key}` : key)
        }
        if ([...key].length === 1) return page.keyboard.insertText(key)
      }
    }
  }
}
