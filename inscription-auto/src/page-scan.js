// Fonctions exécutées DANS la page (frame.evaluate) : elles ne peuvent rien utiliser de l'extérieur.

/** Relève les champs, boutons, messages d'erreur et textes visibles d'un cadre. */
export function scanFrame() {
  const REF = 'data-ia-ref'
  const clean = (text) => (text ?? '').replace(/\s+/g, ' ').trim()
  const elements = []
  const walk = (root) => {
    for (const el of root.querySelectorAll('*')) {
      elements.push(el)
      if (el.shadowRoot) walk(el.shadowRoot)
    }
  }
  walk(document)

  const isVisible = (el) => {
    if (!el?.isConnected) return false
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
    const box = el.getBoundingClientRect()
    // Hors de la page (left:-9999px…) : champ piège, à ignorer.
    return box.width > 1 && box.height > 1 && box.right + scrollX > 0 && box.bottom + scrollY > 0
  }
  const ref = (el) => {
    if (!el.hasAttribute(REF)) {
      window.__iaRef = (window.__iaRef ?? 0) + 1
      el.setAttribute(REF, `${window.__iaRef}-${Math.random().toString(36).slice(2, 7)}`)
    }
    return el.getAttribute(REF)
  }
  const isField = (el) =>
    el.matches('select, textarea') ||
    (el.matches('input') && !['hidden', 'submit', 'button', 'image', 'reset', 'file', 'range', 'color'].includes(el.type))

  const allFields = elements.filter(isField)
  const textById = (ids) =>
    clean((ids ?? '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent).join(' '))

  const labelOf = (el) => {
    const own = clean([...(el.labels ?? [])].map((l) => l.innerText || l.textContent).join(' '))
    const found = own || textById(el.getAttribute('aria-labelledby')) || clean(el.getAttribute('aria-label'))
    if (found) return found.slice(0, 200)
    // Pas de label déclaré : le texte du plus proche bloc qui ne contient que ce champ.
    let parent = el.parentElement
    for (let i = 0; parent && i < 4; i++, parent = parent.parentElement) {
      if (allFields.some((other) => other !== el && parent.contains(other))) break
      const text = clean(parent.innerText)
      if (text && text.length <= 200) return text
    }
    return ''
  }

  const forms = new Map()
  const groupOf = (el) => {
    const form = el.form ?? el.closest('form')
    if (!form) return 'page'
    if (!forms.has(form)) forms.set(form, ref(form))
    return forms.get(form)
  }

  const fields = allFields.map((el) => {
    const isBox = el.type === 'checkbox' || el.type === 'radio'
    const shown = isVisible(el)
    // Cases et listes souvent masquées derrière un habillage : on regarde leur label ou leur conteneur.
    const proxy = (isBox || el.tagName === 'SELECT') && !shown &&
      ([...(el.labels ?? [])].some(isVisible) || (isBox && isVisible(el.parentElement)))
    const label = labelOf(el)
    return {
      ref: ref(el),
      group: groupOf(el),
      tag: el.tagName.toLowerCase(),
      type: (el.getAttribute('type') ?? el.type ?? '').toLowerCase(),
      name: el.name ?? '',
      domId: el.id ?? '',
      autocomplete: (el.getAttribute('autocomplete') ?? '').toLowerCase(),
      placeholder: el.getAttribute('placeholder') ?? '',
      label,
      context: clean(el.closest('fieldset')?.querySelector('legend')?.textContent).slice(0, 120),
      required: el.required || el.getAttribute('aria-required') === 'true' || /\*/.test(label),
      disabled: el.disabled || el.readOnly === true,
      visible: shown || proxy,
      proxied: proxy,
      value: isBox ? el.value : String(el.value ?? ''),
      checked: !!el.checked,
      maxLength: el.maxLength > 0 ? el.maxLength : 0,
      minLength: el.minLength > 0 ? el.minLength : 0,
      pattern: el.getAttribute('pattern') ?? '',
      options: el.tagName === 'SELECT'
        ? [...el.options].slice(0, 400).map((o) => ({ value: o.value, text: clean(o.textContent), disabled: o.disabled }))
        : [],
      invalid: el.getAttribute('aria-invalid') === 'true',
      validationMessage: el.willValidate && !el.validity.valid ? el.validationMessage : '',
    }
  })

  const buttonText = (el) =>
    clean(el.innerText || el.value || el.getAttribute('aria-label') || el.title || el.querySelector('img')?.alt).slice(0, 120)
  const buttons = elements
    .filter((el) => el.matches('button, input[type=submit], input[type=button], input[type=image], [role=button], [role=link], a'))
    .filter(isVisible)
    .map((el) => ({
      ref: ref(el),
      group: groupOf(el),
      link: el.tagName === 'A' || el.getAttribute('role') === 'link',
      submit: el.type === 'submit' || el.type === 'image',
      text: buttonText(el),
      href: el.tagName === 'A' ? el.getAttribute('href') ?? '' : '',
      hint: clean(`${el.id} ${el.getAttribute('name') ?? ''} ${el.getAttribute('data-testid') ?? ''}`),
      disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true',
      inBanner: !!el.closest('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[id*=gdpr i],[class*=gdpr i],[id*=rgpd i],[class*=rgpd i],[id*=didomi i],[id*=onetrust i],[id*=axeptio i],[class*=cmp i],[id*=cmp i]') ||
        /cookie/i.test(clean(el.closest('[role=dialog],dialog,aside,section')?.textContent).slice(0, 1500)),
    }))

  const errors = [
    ...elements
      .filter((el) => el.matches('[role=alert],[aria-live=assertive],[class*=error i],[class*=erreur i],[class*=invalid i],[class*=danger i],[id*=error i]'))
      .filter((el) => !isField(el) && !el.matches('form, body, html, label') && !el.querySelector('input, select, textarea') && isVisible(el))
      .map((el) => clean(el.innerText)),
    ...elements.filter((el) => el.matches('[aria-invalid=true]')).map((el) => textById(el.getAttribute('aria-describedby'))),
  ].filter((text) => text.length >= 4 && text.length <= 300)

  return {
    url: location.href,
    lang: document.documentElement.lang || '',
    title: document.title,
    headings: elements.filter((el) => el.matches('h1, h2, h3') && isVisible(el)).map((el) => clean(el.innerText)).slice(0, 12),
    forms: Object.fromEntries([...forms].map(([form, id]) => [id, {
      about: clean(`${form.id} ${form.getAttribute('name') ?? ''} ${form.className} ${form.getAttribute('action') ?? ''}`).slice(0, 300),
    }])),
    fields,
    buttons,
    errors: [...new Set(errors)],
    lines: (document.body?.innerText ?? '').split('\n').map(clean).filter(Boolean).slice(0, 1500),
  }
}

/** Captchas affichés dans la page principale : { present, solved, challenge }. */
export function scanCaptcha() {
  const box = (el) => el.getBoundingClientRect()
  const shown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box(el).width > 60 && box(el).height > 40
  const frames = [...document.querySelectorAll('iframe')].filter(shown)
  const src = (el) => el.src || ''
  const amazon = [...document.querySelectorAll('awswaf-captcha, .amzn-captcha-modal, #amzn-captcha-verify-button')].some(shown)
  const widget = frames.some((f) =>
    (/recaptcha\/(api2|enterprise)\/anchor/.test(src(f)) && !/size=invisible/.test(src(f))) ||
    (/hcaptcha\.com/.test(src(f)) && /frame=checkbox/.test(src(f)) && !/size=invisible/.test(src(f))) ||
    /arkoselabs|funcaptcha|captcha-delivery|geetest/.test(src(f)),
  ) || amazon || [...document.querySelectorAll('.cf-turnstile, .g-recaptcha:not([data-size=invisible]), .h-captcha:not([data-size=invisible])')].some(shown)
  const challenge = amazon || frames.some((f) =>
    (/recaptcha\/(api2|enterprise)\/bframe/.test(src(f)) || (/hcaptcha\.com/.test(src(f)) && /frame=challenge/.test(src(f)))) &&
    box(f).height > 200 && box(f).top > -500 && box(f).top < innerHeight,
  )
  const solved = [...document.querySelectorAll('[name="g-recaptcha-response"],[name="h-captcha-response"],[name="cf-turnstile-response"],[name="fc-token"]')]
    .some((el) => (el.value ?? '').length > 20)
  return { present: widget || challenge, solved, challenge }
}
