(() => {
  const anchor = document.querySelector('label[for="notes"]')
  if (!anchor) return
  const recipe = location.pathname.split('/').pop().replace(/\.html$/, '')
  if (!/^[a-z0-9-]+$/.test(recipe)) return
  const box = document.createElement('div')
  box.id = 'pop-photo'
  box.innerHTML = `
    <style>
    #pop-photo{border-block:3px double var(--blue);text-align:center;margin:24px auto;padding:16px 0;max-width:490px}
    #pop-photo h3{margin:0 0 12px;text-align:center}
    #pop-photo p,#pop-photo summary{font:16px/1.45 Georgia,serif;margin:8px auto;overflow-wrap:anywhere}
    #pop-photo button{font:bold 17px Georgia,serif;min-height:46px;background:var(--blue);color:white;border-radius:24px;padding:10px 16px;margin:5px 2px;border:0}
    #pop-photo button.primary{background:var(--red)}
    #pop-photo button:disabled{opacity:.55}
    #pop-photo summary{cursor:pointer;color:var(--blue);text-decoration:underline}
    #pop-photo img{display:block;max-width:100%;max-height:55vh;margin:10px auto;border-radius:10px}
    #pop-photo [hidden]{display:none!important}
    #pop-photo input[type=password]{width:95%;height:44px;font-size:16px}
    #pop-photo details{margin-top:12px}
    </style>
    <h3>Pop’s finished dish</h3>
    <img id="plated" alt="Your photo of the finished dish" hidden>
    <div id="startPhoto"><button class="primary" id="addPhoto">Upload an image</button></div>
    <div id="pickPhoto" hidden>
      <button id="camera" class="primary">Take a picture</button>
      <button id="album">Choose from gallery</button>
      <input hidden type="file" id="snap" accept="image/*" capture="environment">
      <input hidden type="file" id="choose" accept="image/*">
    </div>
    <div id="reviewPhoto" hidden>
      <p>Preview · Check your photo before saving.</p>
      <button id="keepPhoto" class="primary">Upload photo</button>
      <button id="again">Retake</button>
      <button id="another">Choose another</button>
    </div>
    <button hidden id="cancelPhoto">Cancel</button>
    <p role="status" id="photoMessage"></p>
    <div id="legacy" hidden><p>This version of the app can’t open the camera. Copy this recipe link into Chrome and tap Upload an image there.</p><button id="copyRecipe">Copy recipe link</button><p id="recipeURL"></p></div>
    <div id="extras"></div>`
  anchor.before(box)
  const el = id => box.querySelector('#'+id)
  const say = text => el('photoMessage').textContent = text
  const legacy = /; wv\)/.test(navigator.userAgent) && !navigator.userAgent.includes('PopsCamera/')
  let saved, preview, db, busy = false
  const lock = value => {
    busy = value
    box.querySelectorAll('button').forEach(b => b.disabled = value)
  }
  function mode(view) {
    for (const id of ['startPhoto','pickPhoto','reviewPhoto','legacy']) el(id).hidden = id !== view
    el('cancelPhoto').hidden = view === 'startPhoto'
    const src = preview || saved?.url
    el('plated').hidden = !src
    if (src) el('plated').src = src
    else el('plated').removeAttribute('src')
    el('extras').hidden = view !== 'startPhoto'
  }
  function readWrite(key, value) {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('photos',value === undefined ? 'readonly':'readwrite')
      const store = tx.objectStore('photos')
      const req = value === undefined ? store.get(key) : value === null ? store.delete(key) : store.put(value,key)
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(tx.error)
    })
  }
  const openDB = () => new Promise((resolve,reject) => {
    const req = indexedDB.open('pops-kitchen-photos',1)
    req.onupgradeneeded = () => req.result.createObjectStore('photos')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  function pick(id) {
    el(id).value = ''
    el(id).click()
  }
  el('copyRecipe').onclick = async () => {
    try { await navigator.clipboard.writeText(el('recipeURL').textContent); say('Recipe link copied.') }
    catch { say('Press and hold the link below to copy it.') }
  }
  el('addPhoto').onclick = () => {
    if (legacy) el('recipeURL').textContent = 'https://contactjosephr04-sudo.github.io/pops-kitchen/'+recipe+'.html#pop-photo'
    mode(legacy ? 'legacy':'pickPhoto')
    say('')
  }
  el('camera').onclick = el('again').onclick = () => pick('snap')
  el('album').onclick = el('another').onclick = () => pick('choose')
  el('cancelPhoto').onclick = () => { preview = null; home() }
  async function prepare(file) {
    if (!file || file.size > 30000000 || file.type === 'image/svg+xml') throw Error()
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      const canvas = document.createElement('canvas')
      const scale = Math.min(1,1440/Math.max(image.naturalWidth,image.naturalHeight))
      canvas.width = Math.max(1,Math.round(image.naturalWidth*scale))
      canvas.height = Math.max(1,Math.round(image.naturalHeight*scale))
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = 'white'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(image,0,0,canvas.width,canvas.height)
      for (const quality of [.85,.72,.55,.38]) {
        const data = canvas.toDataURL('image/jpeg',quality)
        if (data.startsWith('data:image/jpeg;base64,') && data.length < 1200000) return data
      }
      throw Error()
    } finally { URL.revokeObjectURL(url) }
  }
  el('snap').onchange = el('choose').onchange = async event => {
    const file = event.target.files[0]
    if (!file || busy) return
    lock(true)
    say('Preparing your preview…')
    try {
      preview = await prepare(file)
      mode('reviewPhoto')
      say(destination())
    } catch { say('Couldn’t open that image. Try a smaller JPEG or PNG.') }
    finally { lock(false) }
  }
    const repo = 'contactjosephr04-sudo/pops-kitchen-photos'
  const api = 'https://api.github.com/repos/'+repo
  const path = '/contents/dishes/'+recipe+'.jpg'
  let account = null
  const destination = () => (saved ? 'Replaces the current photo. ' : '') +
    (account ? 'Saves here and syncs to the private GitHub album.' : 'Saves only on this device.')
  function home() {
    mode('startPhoto')
    say(saved ? 'Saved '+new Date(saved.time).toLocaleDateString('en-GB')+
      (saved.pending ? ' · Awaiting sync' : saved.sha ? ' · Synced copy' : ' · On this device') :
      account ? 'Private photo sync connected.' : 'Keep a photo here for next time. Saved on this device.')
    el('syncNow').hidden = !account
    el('sendLocal').hidden = !(account && saved && !saved.pending && !saved.sha)
    el('connectBox').hidden = !!account
    el('disconnect').hidden = !account
  }
  async function request(token, suffix, body) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(),12000)
    try {
      const response = await fetch(api+suffix,{
        method:body ? 'PUT':'GET',redirect:'error',cache:'no-store',credentials:'omit',
        referrerPolicy:'no-referrer',signal:controller.signal,
        headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},
        body:body ? JSON.stringify(body):undefined
      })
      if (!response.ok) {
        if (!body && suffix && response.status === 404) return null
        throw Error('Check the private album and token permissions.')
      }
      return await response.json()
    } finally {clearTimeout(timeout)}
  }
  async function verify(token) {
    const info = await request(token,'')
    if (info.private !== true || info.full_name.toLowerCase() !== repo || info.archived) throw Error()
    return info.id
  }
  async function credential(token) {
    const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(token))
    return {key,iv,encrypted,id:await verify(token)}
  }
  async function sync() {
    if (!account) return
    lock(true)
    say('Checking the private album…')
    try {
      const {key,iv,encrypted,id} = account
      const token = new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,encrypted))
      if (await verify(token) !== id) throw Error()
      const remote = await request(token,path)
      let photo
      if (saved?.pending) {
        const result = await request(token,path,{message:'Save finished dish · '+recipe,
          content:saved.url.split(',')[1],...(remote ? {sha:remote.sha}:{})})
        photo = {...saved,pending:false,sha:result.content.sha}
      } else if (saved && !saved.sha) {
        home()
        say('Saved only here. Tap Sync this photo to send it to your album.')
        return
      } else if (remote && remote.sha !== saved?.sha) {
        const content = remote.content.replace(/\s/g,'')
        if (!content.startsWith('/9j/') || content.length > 1200000 || !/^[A-Za-z0-9+/=]+$/.test(content)) throw Error()
        const url = 'data:image/jpeg;base64,'+content
        const img = new Image()
        img.src = url
        await img.decode()
        photo = {url,time:Date.now(),sha:remote.sha,pending:false}
      }
      if (photo) {
        await readWrite(recipe,photo)
        saved = photo
      }
      home()
      if (!remote && !photo && saved) say('Photo kept here. No copy found in the private album.')
    } catch {
      home()
      say((saved ? 'Photo kept here. ' : '')+'Couldn’t sync. Check your connection or reconnect the private album. Retry when online.')
    } finally { lock(false) }
  }
  async function setup() {
    el('extras').innerHTML = `<button id="sendLocal" hidden>Sync this photo</button>
      <details><summary>Private photo sync</summary>
      <div id="connectBox"><p>Optional family setup · Use a private GitHub repository called ${repo} with a README. On each trusted device, use a fine-grained token for only that repository with Contents read and write.</p>
      <p>This site remembers the token on this device. Only connect on a trusted device and site. Photos are kept in GitHub history even after replacement.</p>
      <input id="photoKey" aria-label="Private album token" placeholder="Fine-grained token" type="password" autocomplete="off" spellcheck="false">
      <button id="connectPhoto">Connect private album</button></div>
      <button id="syncNow" hidden>Refresh or retry sync</button><button hidden id="disconnect">Disconnect this device</button>
      <p id="syncMessage" role="status"></p></details>`
    account = await readWrite('_account')
    el('connectPhoto').onclick = async () => {
      const token = el('photoKey').value.trim()
      el('photoKey').value = ''
      const status = el('syncMessage')
      if (!/^github_pat_[a-zA-Z0-9_]+$/.test(token)) { status.textContent = 'Use a fine-grained token for the dedicated private album.'; return }
      lock(true)
      status.textContent = 'Checking album privacy…'
      try {
        const data = await credential(token)
        await readWrite('_account',data)
        account = data
        status.textContent = ''
        home()
        await sync()
      } catch { status.textContent = 'Connection failed. Check the album is private and the token has access.' }
      finally { lock(false) }
    }
    el('disconnect').onclick = async () => {
      try {
        await readWrite('_account',null)
        account = null
        home()
        say('Disconnected. Saved photos remain on this device and in GitHub.')
      } catch { say('Couldn’t disconnect. Try again.') }
    }
    el('syncNow').onclick = sync
    el('sendLocal').onclick = async () => {
      if (!confirm('Upload this photo to the private album and replace any previous photo for this dish?')) return
      try {
        const photo = {...saved,pending:true}
        await readWrite(recipe,photo)
        saved = photo
        await sync()
      } catch { say('Couldn’t save. Try again.') }
    }
    window.addEventListener('online',() => {
      if (account && saved?.pending && !busy && !el('startPhoto').hidden) sync()
    })
  }
  el('keepPhoto').onclick = async () => {
    if (!preview || busy) return
    lock(true)
    try {
      const photo = {url:preview, time:Date.now(), pending:!!account}
      await readWrite(recipe,photo)
      saved = photo
      preview = null
      home()
      if (account) await sync()
    } catch { say('Couldn’t save this photo. Check free storage and try again.') }
    finally { lock(false) }
  }
  async function init() {
    lock(true)
    try {
      db = await openDB()
      saved = await readWrite(recipe)
      await setup()
      home()
      if (account) await sync()
    } catch { say('Photo storage is unavailable. Allow site storage and reopen this recipe.'); return }
    lock(false)
  }
  init()
  if (location.hash === '#pop-photo') box.scrollIntoView()
})()
