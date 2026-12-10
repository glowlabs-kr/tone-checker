/* 톤체커 — 공개 PWA 서비스워커
   앱 셸(HTML·아이콘·매니페스트)을 미리 캐시하고, 폰트 CDN 응답도 한 번 받으면 보관합니다.
   화면 로직은 그대로 두고 이 파일만 바꿔 배포하면 됩니다. */
'use strict';

const VERSION = 'tonechecker-v6';
const SHELL = VERSION + '-shell';
const RUNTIME = VERSION + '-runtime';

const SHELL_FILES = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon.ico',
  'og.png'
];

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(SHELL);
    await Promise.all(SHELL_FILES.map(function (url) {
      return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      if (key.indexOf('tonechecker-') === 0 && key !== SHELL && key !== RUNTIME) return caches.delete(key);
      return null;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 1) 페이지 이동: 네트워크 우선, 끊기면 캐시된 앱 셸
  if (request.mode === 'navigate') {
    event.respondWith((async function () {
      const cache = await caches.open(SHELL);
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) cache.put('index.html', fresh.clone());
        return fresh;
      } catch (e) {
        return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 2) 같은 출처 파일: 캐시 먼저 보여 주고 뒤에서 갱신
  if (url.origin === self.location.origin) {
    event.respondWith((async function () {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(request, { ignoreSearch: true });
      const refresh = fetch(request).then(function (response) {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(function () { return null; });
      return hit || (await refresh) || Response.error();
    })());
    return;
  }

  // 3) 폰트·CDN 스타일: 첫 방문 뒤에는 오프라인에서도 같은 글꼴
  if (FONT_HOSTS.indexOf(url.hostname) !== -1) {
    event.respondWith((async function () {
      const cache = await caches.open(RUNTIME);
      const hit = await cache.match(request);
      if (hit) {
        fetch(request).then(function (response) {
          if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
        }).catch(function () {});
        return hit;
      }
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
        return response;
      } catch (e) {
        return Response.error();
      }
    })());
  }
});
