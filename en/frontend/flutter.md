# Flutter %{#flutter}%

The Flutter client lives in `apps/bieyuan-flutter/` and targets Android / iOS, plus a web host that doubles as the H5 demo site. GetX handles routing, dependency injection and state, while the request layer is a hand-written `dio` client that talks straight to the gateway's `/api/app/video/*` and auth endpoints. Page structure and field mapping mirror the React Native app one-to-one.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Dart SDK | `>=3.4.0 <4.0.0`, `flutter_lints ^4.0.0` (`analysis_options.yaml` includes `flutter_lints/flutter.yaml`) |
| Dependencies | `get ^4.6.6` (routing / DI / state), `dio ^5.7.0` (HTTP), `get_storage ^2.1.1` (local persistence), `cupertino_icons ^1.0.8`; `assets/images/` is the declared asset directory |
| Platform hosts | `android/`, `ios/` and `web/` all exist; `applicationId` is `cc.bieyuan.flutter` and release builds still use the debug signing config |
| Pages | Splash, login, four-tab shell (home / collection / favorites / profile), movie detail, playlist detail |
| State | `auth_store` (session), `favorite_store` (local favorites persisted as JSON), `settings_store` (dark mode / language), plus `MainController` for the bottom tab index |
| Theme & i18n | Light and dark `ThemeData` with a `ThemeExtension` palette read through `context.palette`; `zh` / `en` dictionaries with `t()` and `typeName()` |
| Gateway | Defaults to `https://api.bieyuan.cc`, overridable with `--dart-define=API_BASE_URL=...`, 15 s timeout |
| H5 demo | `pnpm build:flutter:h5` (`--base-href /bieyuan-flutter-h5/`) → deployed to `/bieyuan-flutter-h5/` |
| Tests | Two `RatingStars` widget tests |

## Structure and routes %{#structure}%

The project is layered by responsibility; only top-level directories are listed (subdirectories and files are grouped by layer):

```
bieyuan-flutter/
├── lib/                    App code: entry, routes, pages, components, API, state, theme and i18n
├── assets/                 Static assets: tab icons, backgrounds, rating stars and logo, two sets per theme
└── hosts & build config    Android / iOS / web hosts, dependency manifest and build output
```

Route table:

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `SplashPage` | `Get.offAllNamed` to `/main` when a session exists, otherwise `/login` |
| `/login` | `LoginPage` | Account/password login with the demo account pre-filled (`DefaultLogin` in `config/index.dart`) |
| `/main` | `MainPage` | Four bottom tabs (home / collection / favorites / profile) driven by `MainController` |
| `/movie/:id` | `MovieDetailPage` | Pushed with `Get.toNamed('/movie/<id>')`; the controller reads `Get.parameters['id']` |
| `/playlist/:id` | `PlaylistDetailPage` | Playlist info card plus a three-column movie grid, opened from playlist cards |

There is no global auth middleware: home, collection, movie detail and playlist detail are all browsable as a guest, and the session only gates profile entries and playlists inside favorites; pages redirect to `/login` when needed.

## Components %{#components}%

Flutter components are widgets; screens are `Scaffold` based, colours come from `context.palette` and copy from `t()`:

| Widget | Location | Key parameters | Purpose |
| --- | --- | --- | --- |
| `BieYuanApp` | `lib/main.dart` | none (`const`) | Root widget: `GetMaterialApp` with themes and routes |
| `MainPage` | `lib/pages/main_page.dart` | none (`const`) | Bottom navigation over the four tabs (`IndexedStack`); PNG icons are tinted with `BlendMode.srcIn` in dark mode |
| `HomePage` | `lib/pages/home/home_page.dart` | none (`GetView<HomeController>`) | Background image + `HomeHeader` + top tabs + content |
| `FeaturedView` / `TypeListView` | `lib/pages/home/` | `TypeListView` needs `typeId`, `typeName` | Featured (poster wall + horizontal rows) / three-column poster grid; both keep state via `AutomaticKeepAliveClientMixin` |
| `MovieDetailPage` | `lib/pages/movie/movie_detail_page.dart` | none (reads `Get.parameters['id']`) | Scroll-driven header, poster info, synopsis, similar movies, related playlists, comments |
| `PlaylistDetailPage` | `lib/pages/playlist/playlist_detail_page.dart` | none (reads `Get.parameters['id']`) | Playlist info card plus a three-column movie grid |
| `MoviePosterCard` | `lib/widgets/movie_poster_card.dart` | `movie`, `width = 106`, `tag`, `light`, `shadow`, `showRating` / `showTitle` / `showGenres` / `showTag` / `showActions`, `onPress` | Poster card, taps through to detail by default |
| `MovieSection` | `lib/widgets/movie_section.dart` | `title`, `typeId`, `category = 'default'`, `cardWidth = 106` | Horizontal movie row for one category with a refresh action |
| `PlaylistCard` | `lib/widgets/playlist_card.dart` | `playlist`, `width`, `posters`, `textColor`, `onPress` | Six stacked posters plus title / author / likes / comments; taps through to playlist detail |
| `HomeHeader` / `HomeHero` / `MovieCardSlider` / `MovieCardStack` | `lib/widgets/` | see each constructor | Home search header, poster wall, sliding cards, stacked cards |
| `GuessYouLikeSection` | `lib/widgets/guess_you_like_section.dart` | none (`const`) | For you / new releases / trending / coming soon tabs |
| `RatingStars` / `RatingDisplay` | `lib/widgets/rating_stars.dart`, `rating_display.dart` | `rating`, `size`, `gap`, `showScore` | Star rating (shows a placeholder at 0) / large detail-page score with the rating source label |
| `CommentList` / `Skeleton` / `EmptyState` | `lib/widgets/` | see each constructor | Comment list (demo data), skeletons, empty state (empty favorites or playlists) |

New pages follow the same shape: a page plus a `GetxController`, registered in the route constants and route table (with a `Binding`); shared cards, ratings and sections go into `lib/widgets/`, models come from `MovieItem` / `PlaylistItem` under `models/`, copy uses `t()` and colours use `context.palette`.

```dart
// Navigation (detail routes take an id segment)
Get.toNamed('/movie/${movie.id}');
Get.toNamed('/playlist/${playlist.id}');

// Call the API layer directly
final page = await MovieApi.getMovieList(category: 'new', page: 1, pageSize: 20);
final detail = await MovieApi.getMovieDetail(page.list.first.id);

// Favorites (persisted locally)
Get.find<FavoriteController>().toggleFavorite(movie);
```

## Contract and request layer %{#contract}%

Conventions of the hand-written request layer:

- The `dio` singleton takes `baseUrl` from `String.fromEnvironment('API_BASE_URL')`, defaulting to `https://api.bieyuan.cc`; connect, receive and send timeouts are all 15 s;
- The request interceptor adds `Authorization: Bearer <token>` from `get_storage`; responses are unwrapped from `{ code, msg, data }`, where `200` / `0` resolve, `401` clears the stored token before throwing `ApiException`, and every other business code or HTTP status throws an `ApiException` with a Chinese message;
- Video module: `GET /api/app/video/types` (categories, memory-cached, `force` refreshes), `GET /api/app/video/videos` (paging; `category` maps to `sort` — hot→hot, new→latest, classic→rating; `default` is shuffled client-side; no server search, so `keyword` filters titles locally) and `GET /api/app/video/videos/{id}` (detail);
- Playlist module is still a demo: six built-in playlist definitions whose movies come from the real list endpoint; the backend `/api/app/collection/**` contract is not integrated yet;
- User module: `POST /login` returns `token`, `GET /getInfo` returns `user` / `roles` / `permissions`, `DELETE /logout` ends the session;
- Field mapping follows MacCMS: `posterUrl` → `poster`, `countries` → `area`, `vodState` → `remarks`, `content` stripped of markup becomes the synopsis, and people/genre strings are split on commas, full-width commas, slashes and pipes.

Current state of the generator:

```bash
# Contract → clients (single source of truth: spec/video/openapi/video-public.yaml)
bash scripts/gen-frontend.sh
```

The script writes to `generated/clients/{ts,flutter,kotlin}` at the repo root (gitignored) and never into `apps/bieyuan-flutter/lib/api`: the Flutter output uses the `dart-dio` template with `pubName=bieyuan_api_client`. `lib/api/` therefore remains the hand-written client used by the pages, and migrating to the generated output is a separate step.

## Running and building %{#run}%

```bash
cd apps/bieyuan-flutter

flutter pub get
flutter run                     # device / simulator
flutter devices                 # list devices

# Gateway defaults to https://api.bieyuan.cc; override with dart-define
flutter run --dart-define=API_BASE_URL=http://localhost:8080

flutter build apk --release     # Android APK
flutter build appbundle         # Android AAB
flutter build ios --release     # iOS (macOS + Xcode signing)
flutter build web               # web build
```

Web build and the H5 demo site:

```bash
# Repo root: flutter build web --release --base-href /bieyuan-flutter-h5/ --dart-define=API_BASE_URL=...
pnpm build:flutter:h5

# Deploy to the admin site sub-path /bieyuan-flutter-h5/
pnpm ship:flutter:h5
```

`scripts/build-flutter-h5.mjs` pins `--base-href /bieyuan-flutter-h5/`, reads the gateway from the `API_BASE_URL` environment variable (default `https://api.bieyuan.cc`) and outputs to `build/web`.

Android release builds still use the debug signing config (marked TODO in `android/app/build.gradle.kts`); production releases need a real signing configuration.

## Testing %{#test}%

`test/widget_test.dart` covers `RatingStars` with two cases: the no-rating placeholder and five stars plus a numeric score.

```bash
cd apps/bieyuan-flutter
flutter test
flutter analyze
```

Suggested next tests: route table resolution and the `/playlist/:id` parameter, category tab state retention on home, envelope unwrapping and `ApiException` behaviour in `MovieApi`, and the redirect to login when a guest opens playlist favorites.
