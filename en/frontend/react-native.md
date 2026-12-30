# React Native Mobile %{#react-native}%

The mobile app lives in `apps/bieyuan-reactnative/` and is built with React Native 0.83 + Expo 55: `expo-router` provides file-based routing, Zustand holds state, axios backs the request layer, and business calls are split into video, playlist and user modules that hit `/api/app/video/*`, `/login`, `/getInfo` and `/logout` on the gateway. The same project also exports a web bundle used as the H5 demo site.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Runtime | Expo `~55.0.32`, React 19.2, React Native 0.83.10, routing via `expo-router` `~55.0.18` |
| Entry | `package.json` `main: ./src/main.tsx`, which calls expo-router's `renderRootComponent` |
| Route root | The expo-router plugin points the route root at `./src/views` (same value in `plugins` and `extra.router` of `app.json`) |
| Pages | Startup redirect, login, four-tab shell (home / collection / favorites / profile), movie detail (modal), playlist detail |
| State | Zustand stores: auth, favorites, app settings (dark mode / language); local persistence via `react-native-mmkv` |
| Theme & i18n | Two palettes (light / dark) plus `zh` / `en` dictionaries; both choices are persisted locally |
| Gateway | Defaults to `https://api.bieyuan.cc`, overridable with `EXPO_PUBLIC_API_BASE_URL`, 15 s timeout |
| Native project | `android/` is generated (minSdk 26, cleartext traffic allowed); `ios/` is not committed and needs `expo prebuild` on macOS |
| H5 demo | `build:h5:demo` exports the web bundle and patches the sub-path, deployed to `/bieyuan-reactnative-h5/` |

## Structure and config %{#structure}%

The project is layered by responsibility; only top-level directories are listed (subdirectories and files are grouped by layer):

```
bieyuan-reactnative/
├── src/                Renderer: entry, routes, pages, components, API, state, theme and i18n
├── android/            Android host project
└── build & packaging   Expo config, Babel / Metro aliases and the dependency manifest
```

## Request API %{#api}%

The request layer is an axios singleton: `baseURL` comes from the config module (`EXPO_PUBLIC_API_BASE_URL`, default `https://api.bieyuan.cc`) with a 15-second timeout. The request interceptor reads `@bieyuan_token` from local storage and adds `Authorization: Bearer <token>` (no token means guest browsing).

The response interceptor handles the shared envelope `{ code, msg, data }`:

- `code` of `200` / `0` resolves and passes the body to the business modules;
- a body without `code` (contract endpoints that return bare JSON) is returned as-is;
- `code` of `401` clears the stored token and rejects silently, leaving login guidance to the caller;
- any other business code is shown through the global `$error` before rejecting;
- transport failures resolve to `{ code: -1, msg, data: null }`, with Chinese fallback messages for 400 / 401 / 403 / 404 / 500 / 502 / 503 / 504.

Business modules and their backend routes:

| Module | Exports | Backend route | Notes |
| --- | --- | --- | --- |
| Video | `getVideoTypes` | `GET /api/app/video/types` | Categories, cached in memory; `force` refreshes |
| Video | `getMovieList` | `GET /api/app/video/videos` | Paged list; `category` maps to `sort` (hot→hot, new→latest, classic→rating); the recommended feed is shuffled client-side; no server search, so `keyword` filters titles locally |
| Video | `getMovieDetail` | `GET /api/app/video/videos/{id}` | Detail, plus `language`, `state`, `version`, `playUrl` |
| Video | `getHomeSlides` | Reuses the two calls above | First 4 top-level categories × 6 posters each form the home poster wall |
| Playlist | `getPlaylistList` / `getPlaylistDetail` / `getRelatedPlaylists` | None (demo data) | Six built-in playlist definitions; the movies inside are fetched through `getMovieList` |
| User | `login` / `getInfo` / `logout` | `POST /login`, `GET /getInfo`, `DELETE /logout` | Login returns `token`; `getInfo` returns `user` / `roles` / `permissions` |

Modules normalise responses to `{ code, message, data }` (the server key is `msg`, mapped once inside the module); list calls turn `data = { items, total, page, pageSize }` into `{ list, total, page, pageSize, hasMore }` for pages.

The backend `VideoView` follows MacCMS `vod_*` naming (`vodState` for the source state, `vodVersion` for the version, and so on), and the page model maps it explicitly: `posterUrl` → `poster`, `countries` → `area`, `content` stripped of markup and entities becomes the synopsis, and `actors` / `directors` / `genres` are split on commas, full-width commas, slashes and pipes.

```ts
import { getMovieDetail, getMovieList } from '@/api/movie'
import { login } from '@/api/user'

await login({ username: '<username>', password: '<password>' })                // POST /login
const page = await getMovieList({ category: 'new', page: 1, pageSize: 20 })    // GET /api/app/video/videos
const { list, total, hasMore } = page.data                                     // list is MovieItem[]
const detail = await getMovieDetail(String(list[0].id))                        // GET /api/app/video/videos/{id}
```

## Components %{#components}%

The app does not use `by-ui` (a Vue library); UI is built from React Native primitives (`View` / `Text` / `Image` / `FlatList` / `Pressable`) plus Expo capabilities (`expo-linear-gradient`, `expo-router`, `@expo/vector-icons`):

```tsx
import { useEffect, useState } from 'react'
import { FlatList, Image, Text, View } from 'react-native'
import { getMovieList, type MovieItem } from '@/api/movie'

export default function MovieList() {
  const [movies, setMovies] = useState<MovieItem[]>([])

  useEffect(() => {
    getMovieList({ category: 'hot', page: 1, pageSize: 20 })
      .then((res) => setMovies(res.data?.list ?? []))
      .catch(() => {})
  }, [])

  return (
    <View>
      <FlatList
        data={movies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            <Image source={{ uri: item.poster }} style={{ width: 96, height: 136 }} />
            <Text>{item.title}</Text>
            <Text>{item.rating ? item.rating.toFixed(1) : 'No rating'}</Text>
          </View>
        )}
      />
    </View>
  )
}
```

Reuse rules and conventions:

- Move shared poster cards, ratings, sections, playlist cards, skeletons and empty states into `src/components/`, and type props with the interfaces declared in `src/api/*` (`MovieItem`, `VideoTypeItem`, `PlaylistItem`) instead of duplicate ones;
- The global runtime exposes `useState` / `useEffect` / `View` / `Text` on `globalThis`, so screens may omit those imports; custom components and business modules should still import explicitly for readability and type hints;
- Theme-dependent styles must come from `useTheme()` rather than hard-coded colours; for dark mode, mount both background images and toggle opacity so switching does not re-decode a large image;
- All copy goes through the i18n dictionary (`t()` in components, the global `tGlobal` in utilities) instead of inline Chinese or English strings;
- Dialogs and toasts use the injected imperative helpers (`$baseConfirm`, `$error`, …) provided by the root layout.

## Running and packaging %{#run}%

```bash
# Install dependencies
pnpm --dir apps/bieyuan-reactnative install

# Development (Expo dev server / dev client)
pnpm --dir apps/bieyuan-reactnative dev
pnpm --dir apps/bieyuan-reactnative dev:android    # build and install on Android
pnpm --dir apps/bieyuan-reactnative dev:ios        # macOS required
pnpm --dir apps/bieyuan-reactnative dev:h5         # run in the browser

# Web bundle
pnpm --dir apps/bieyuan-reactnative build:h5       # expo export --platform web → dist/
pnpm build:h5:demo                                 # repo root: export + sub-path patch
pnpm ship:h5:prod                                  # deploy to /bieyuan-reactnative-h5/
```

Packaging uses the Expo toolchain (`expo prebuild` + `eas build`, or `expo export`); `eas.json` is not committed yet. `android/` is already generated; iOS requires `expo prebuild` on macOS.

The H5 demo chain: `scripts/build-h5-demo.mjs` first exports the web bundle with `EXPO_PUBLIC_API_BASE_URL` (default `https://api.bieyuan.cc`), then prefixes the entry HTML scripts, favicon and bundled `/assets/` URLs with `/bieyuan-reactnative-h5`, and injects a runtime shim that strips the prefix from `location.pathname` so `expo-router` still matches routes from the root. The `dist/` output is served from the admin site under `/bieyuan-reactnative-h5/`.

## Contract consumption %{#contract}%

- The single source of truth is `spec/video/openapi/video-public.yaml`: `servers` is `/api/app/video`, responses are `{ code, msg, data }`, paging is `data = { items, total, page, pageSize }` and failures are `{ code, msg, data: null }`;
- `scripts/gen-frontend.sh` generates `ts` (typescript-axios), `dart-dio` and `kotlin` clients into `generated/clients/` at the repo root (gitignored); it never writes into hand-written client directories;
- The app does not consume generated clients yet: types (`MovieItem`, `VideoTypeItem`, `PlaylistItem`) are declared next to `src/api`, and the field mapping against `VideoView` is hand-written; migrating to the generated clients is a separate step;
- Video calls hit the gateway route `/api/app/video/**`; playlists and favorites already have a backend contract at `/api/app/collection/**` (`spec/collection/openapi/collection.yaml`), which the app has not integrated — it uses built-in demo playlists plus local favorites;
- Auth still uses the gateway root paths `/login`, `/getInfo`, `/logout` (proxied to the auth service), sharing token semantics with the admin app.
