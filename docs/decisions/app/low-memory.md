# Low memory

Every start adds Chromium's `--enable-low-end-device-mode`: smaller image and GPU caches,
released sooner. With four game views it was the biggest saving measured (2026-12-05, four
views on screen):

| | Total PSS |
|---|---|
| `pnpm start`, without it | 4.5–5 GB |
| `pnpm start`, with it | 2.5 GB after the start, 3 GB later |
| Packaged build, with it | 2–2.5 GB |

No lag was noticed. It's always on, not a setting, so every way of starting the app gets it.

Not added, because they weren't measured: `--js-flags=--optimize-for-size` (costs CPU), and
turning off `SpareRendererForSitePerProcess` and `BackForwardCache`. Not wanted: a heap cap
(a view would crash instead of slowing down), `--in-process-gpu` (one GPU failure would close the
whole app) and `--disable-site-isolation-trials` (weaker isolation of embedded sites).
