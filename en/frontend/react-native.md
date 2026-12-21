# React Native Mobile %{#react-native}%

The mobile app lives in `apps/bieyuan_reactNative/`, built with React Native 0.74 + Expo 51. API types come straight from the contract package `@BieYuan/contract`; the request layer is a thin `fetch` wrapper.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Runtime | Expo `~51.0.28`, React 18.2, React Native 0.74.5 |
| Entry | `package.json` `main: node_modules/expo/AppEntry.js` |
| Committed source | `src/api/client.ts` (request layer), `app.json` (Expo config) |
| Pending | Root `App.js` / `App.tsx` and screens (Expo's default entry expects a root App file) |

## Structure and config %{#structure}%

```
apps/bieyuan_reactNative/
├── app.json        Expo config: name, slug, version, splash, ios/tablet, android adaptiveIcon
├── package.json    expo / react / react-native versions and scripts
└── src/
    └── api/
        └── client.ts   fetch layer + contract types
```

`app.json` highlights: `name` / `slug` are `BieYuan 一源` / `BieYuan-rn`, `orientation: portrait`, `userInterfaceStyle: light`, splash color `#007722`, iOS tablet support, Android adaptive icon.

## Request API %{#api}%

`src/api/client.ts` exposes a small API object. The gateway is read from `EXPO_PUBLIC_GATEWAY_URL` (default `http://127.0.0.1:8080`).

```ts
import { api, setToken } from '../src/api/client'

setToken('your-token')                     // stored in memory, sent as header.token
const chart = await api.nowPlaying()        // GET /chart/charts/now_playing → ChartPage
const coming = await api.comingSoon()       // GET /chart/charts/coming_soon → ChartPage
const movies = await api.hotMovies('热门')   // GET /movie/movies?category=热门 → PagedMovies
const reviews = await api.bestReviews()     // GET /review/reviews/best → { total, data: Review[] }
```

| Export | Signature | Description |
| --- | --- | --- |
| `setToken(t)` | `void` | Sets the `token` header |
| `api.nowPlaying()` | `Promise<ChartPage>` | Now playing |
| `api.comingSoon()` | `Promise<ChartPage>` | Coming soon |
| `api.hotMovies(category?)` | `Promise<PagedMovies>` | Hot movies, default category “热门” |
| `api.bestReviews()` | `Promise<{ total: number; data: Review[] }>` | Best reviews |

Errors: non-2xx responses are parsed as `Problem` (`type` / `title` / `status` / `detail`) and thrown as `Error(problem.detail || problem.title)`.

## Components %{#components}%

The mobile app does not use `by-ui` (a Vue library); UI is built with React Native primitives (`View` / `Text` / `Image` / `FlatList` / `Pressable`) and Expo APIs:

```tsx
import { useEffect, useState } from 'react'
import { FlatList, Image, Text, View } from 'react-native'
import type { ChartPage } from '@BieYuan/contract'
import { api } from './src/api/client'

export default function HomeScreen() {
  const [chart, setChart] = useState<ChartPage>()

  useEffect(() => {
    api.nowPlaying().then(setChart).catch(console.warn)
  }, [])

  return (
    <View>
      <FlatList
        data={chart?.data ?? []}
        keyExtractor={(item) => String(item.movieId)}
        renderItem={({ item }) => (
          <View>
            <Image source={{ uri: item.poster }} style={{ width: 96, height: 136 }} />
            <Text>{item.title}</Text>
            <Text>{item.rating.toFixed(1)}</Text>
          </View>
        )}
      />
    </View>
  )
}
```

Reuse rules: move shared poster cards, ratings and list rows into `src/components/`, type props with contract types (`ChartEntry`, `Movie`) instead of duplicate interfaces.

## Running and packaging %{#run}%

```bash
pnpm --dir apps/bieyuan_reactNative install

pnpm --dir apps/bieyuan_reactNative start      # Expo dev server
pnpm --dir apps/bieyuan_reactNative android    # launch Android
pnpm --dir apps/bieyuan_reactNative ios        # launch iOS (macOS required)
```

Packaging uses the Expo toolchain (`expo prebuild` + `eas build`, or `expo export`); `eas.json` is not committed yet. For bare native projects run `expo prebuild` to generate `android/` and `ios/`.

## Contract consumption %{#contract}%

- Types: `@BieYuan/contract`, generated from `spec/` by `scripts/gen-frontend.sh`;
- The mobile app does not run orval; it only consumes generated TS types with its own fetch layer;
- Gateway prefixes match contract `servers.url`: `/chart/*`, `/movie/*`, `/review/*`, routed by gateway 8080.
