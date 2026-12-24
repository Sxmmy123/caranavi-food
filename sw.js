// El caché se limita a la interfaz estática. No guardar peticiones de datos, mapas o medios.
const scope=new URL(self.registration.scope).pathname
const namePrefix='caranavi-static-'+(scope==='/'?'':scope+'-')
const version=namePrefix+'0c3647412798'
const shell=['/','/manifest.webmanifest','/icon.svg','/logo.svg','/icon-192.png','/icon-512.png','/maskable.png',"/assets/index-C3vxNSaH.css","/assets/index-Dpol-TZK.js","/assets/nunito-sans-latin-wght-normal-BWQ3gi2K.woff2","/assets/oswald-latin-700-normal-vy6hmKSr.woff2","/assets/publicImage-B3C530SX.js","/assets/rolldown-runtime-CbXtAM7H.js"].map(path=>scope+path.slice(1))
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(namePrefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
  const request=event.request
  const url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==self.location.origin||url.search||request.headers.has('authorization'))return
  if(!url.pathname.startsWith(scope))return
  if(request.mode==='navigate'&&[scope,scope+'index.html'].includes(url.pathname)){
    event.respondWith(fetch(request).catch(()=>caches.match(scope)))
    return
  }
  if(!shell.includes(url.pathname)&&!/^assets\/[\w-]+\.(js|css|woff2?)$/.test(url.pathname.slice(scope.length)))return
  event.respondWith(caches.open(version).then(async cache=>{
    // La compilación entrega archivos públicos con nombre versionado. Vite añade Vary: Origin.
    const hit=await cache.match(request,{ignoreVary:true})
    if(hit)return hit
    const result=await fetch(request)
    if(result.ok&&!result.redirected&& !/no-store|private/i.test(result.headers.get('cache-control')||''))await cache.put(request,result.clone())
    return result
  }))
})
