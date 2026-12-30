# Flutter 端 %{#flutter}%

Flutter 端位于 `apps/bieyuan-flutter/`，面向 Android / iOS，同时能构建 Web 宿主作为 H5 演示站。工程用 Flutter + GetX 组织路由、依赖注入与状态，请求层是基于 `dio` 的手写客户端，直接对接网关 `/api/app/video/*` 与登录相关接口，页面结构、字段映射与 React Native 端保持一一对应。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| Flutter / Dart | Dart SDK `>=3.4.0 <4.0.0`；`flutter_lints ^4.0.0`（`analysis_options.yaml` 引用 `flutter_lints/flutter.yaml`） |
| 依赖 | `get ^4.6.6`（路由 / 依赖注入 / 状态）、`dio ^5.7.0`（网络）、`get_storage ^2.1.1`（本地存储）、`cupertino_icons ^1.0.8`；`assets/images/` 已声明为资源目录 |
| 平台宿主 | `android/`、`ios/`、`web/` 均存在；`applicationId` 为 `cc.bieyuan.flutter`，release 暂用 debug 签名 |
| 页面 | 启动页、登录页、主框架四 Tab（首页 / 盘点 / 收藏 / 我的）、影片详情、片单详情 |
| 状态 | `auth_store`（登录态）、`favorite_store`（本地收藏，JSON 持久化）、`settings_store`（暗黑模式 / 语言）；另有 `MainController` 管底部 Tab 切换 |
| 主题与多语言 | 明暗两套 `ThemeData` + `ThemeExtension` 色板（页面用 `context.palette` 取色）；中英词典 + `t()` / `typeName()` |
| 网关 | 默认 `https://api.bieyuan.cc`，可用 `--dart-define=API_BASE_URL=...` 覆盖，超时 15s |
| H5 演示站 | `pnpm build:flutter:h5`（`--base-href /bieyuan-flutter-h5/`）→ 部署到 `/bieyuan-flutter-h5/` |
| 测试 | 两个 `RatingStars` 组件测试 |

## 目录与路由 %{#structure}%

工程按职责分层，只列一级目录（子目录与文件按层归并）：

```
bieyuan-flutter/
├── lib/                    应用代码：入口、路由、页面、组件、接口、状态、主题与多语言
├── assets/                 静态资源：Tab 图标、背景图、评分星与 Logo，按明暗两套
└── 平台宿主与构建配置        android / ios / web 宿主工程、依赖声明与构建产物
```

路由表：

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `SplashPage` | 首帧后按登录态 `Get.offAllNamed` 到 `/main` 或 `/login` |
| `/login` | `LoginPage` | 账号密码登录，默认预填演示账号（`config/index.dart` 的 `DefaultLogin`） |
| `/main` | `MainPage` | 底部四 Tab：首页 / 盘点 / 收藏 / 我的，`MainController` 控制当前下标 |
| `/movie/:id` | `MovieDetailPage` | 海报卡片通过 `Get.toNamed('/movie/<id>')` 进入，参数从 `Get.parameters['id']` 取 |
| `/playlist/:id` | `PlaylistDetailPage` | 片单信息卡 + 三列影片网格，由盘点 / 收藏页的片单卡片进入 |

全站没有全局登录中间件：首页、盘点、影片与片单详情游客都能浏览，登录态只影响个人中心与收藏里的片单等入口，需要时由页面自行引导到 `/login`。

## 组件使用方法 %{#components}%

Flutter 侧组件即 Widget，页面以 `Scaffold` 组织，颜色一律取自主题色板 `context.palette`，文案取自 `t()`：

| Widget | 位置 | 主要参数 | 用途 |
| --- | --- | --- | --- |
| `BieYuanApp` | `lib/main.dart` | 无（`const`） | 根组件：`GetMaterialApp` + 明暗主题 + 路由表 |
| `MainPage` | `lib/pages/main_page.dart` | 无（`const`） | 底部导航，`IndexedStack` 承载首页 / 盘点 / 收藏 / 我的；暗黑下用 `BlendMode.srcIn` 给 PNG 图标染色 |
| `HomePage` | `lib/pages/home/home_page.dart` | 无（`GetView<HomeController>`） | 背景图 + `HomeHeader` + 顶部标签 + 内容区 |
| `FeaturedView` / `TypeListView` | `lib/pages/home/` | `TypeListView` 需 `typeId`、`typeName` | 精选（海报墙 + 横向影片行）/ 三列海报网格，均用 `AutomaticKeepAliveClientMixin` 保活 |
| `MovieDetailPage` | `lib/pages/movie/movie_detail_page.dart` | 无（从 `Get.parameters['id']` 取参） | 滚动渐变标题栏 + 海报信息 + 简介 + 相似影片 + 相关影单 + 评论 |
| `PlaylistDetailPage` | `lib/pages/playlist/playlist_detail_page.dart` | 无（从 `Get.parameters['id']` 取参） | 片单信息卡 + 三列影片网格 |
| `MoviePosterCard` | `lib/widgets/movie_poster_card.dart` | `movie`、`width = 106`、`tag`、`light`、`shadow`、`showRating` / `showTitle` / `showGenres` / `showTag` / `showActions`、`onPress` | 海报卡片，默认点击跳详情 |
| `MovieSection` | `lib/widgets/movie_section.dart` | `title`、`typeId`、`category = 'default'`、`cardWidth = 106` | 按分类拉取横向影片行，支持「换一批」 |
| `PlaylistCard` | `lib/widgets/playlist_card.dart` | `playlist`、`width`、`posters`、`textColor`、`onPress` | 片单卡片：六张海报堆叠 + 标题 / 作者 / 点赞 / 评论数，默认点击进片单详情 |
| `HomeHeader` / `HomeHero` / `MovieCardSlider` / `MovieCardStack` | `lib/widgets/` | 见各组件构造参数 | 首页头部搜索栏、海报墙、滑动卡片与卡片堆叠 |
| `GuessYouLikeSection` | `lib/widgets/guess_you_like_section.dart` | 无（`const`） | 猜你喜欢 / 近期上线 / 热播榜 / 即将上映 Tab |
| `RatingStars` / `RatingDisplay` | `lib/widgets/rating_stars.dart`、`rating_display.dart` | `rating`、`size`、`gap`、`showScore` | 三星态星星评分（0 分显示「暂无评分」）/ 详情页左侧大号分数 + 豆瓣评分 |
| `CommentList` / `Skeleton` / `EmptyState` | `lib/widgets/` | 见各组件构造参数 | 评论列表（演示数据）、骨架屏、空态占位（收藏 / 片单为空时） |

新增页面时按同样结构：页面 + `GetxController`，路由登记到路由常量与路由表（含 `Binding`）；跨页面复用的卡片、评分、区块放到 `lib/widgets/`，数据统一用 `models/` 下的 `MovieItem` / `PlaylistItem`；文案走 `t()`，颜色走 `context.palette`。

```dart
// 页面跳转（详情路由带 id 参数）
Get.toNamed('/movie/${movie.id}');
Get.toNamed('/playlist/${playlist.id}');

// 直接调用接口层
final page = await MovieApi.getMovieList(category: 'new', page: 1, pageSize: 20);
final detail = await MovieApi.getMovieDetail(page.list.first.id);

// 收藏读写（本地持久化）
Get.find<FavoriteController>().toggleFavorite(movie);
```

## 生成 API 客户端 %{#contract}%

手写请求层的网关约定：

- `dio` 单例的 `baseUrl` 取 `String.fromEnvironment('API_BASE_URL')`，默认 `https://api.bieyuan.cc`；连接 / 接收 / 发送超时均为 15 秒；
- 请求拦截从 `get_storage` 读取 token 注入 `Authorization: Bearer <token>`；响应按统一 envelope `{ code, msg, data }` 解包，`code` 为 `200` / `0` 视为成功，`401` 先清本地 token 再抛 `ApiException`，其余业务码与 HTTP 状态码都抛带中文文案的 `ApiException`；
- 视频模块三个接口：`GET /api/app/video/types`（分类，内存缓存，`force` 可刷新）、`GET /api/app/video/videos`（分页，`category` 映射 `sort`：hot→hot、new→latest、classic→rating；`default` 在客户端洗牌；服务端无检索参数，`keyword` 按标题前端过滤）、`GET /api/app/video/videos/{id}`（详情）；
- 片单模块当前是演示实现：内置 6 个片单定义，片单内影片复用真实的影片列表接口；后端已有的 `/api/app/collection/**` 契约尚未接入；
- 用户模块：`POST /login` 取 `token`、`GET /getInfo` 取 `user` / `roles` / `permissions`、`DELETE /logout`；
- 字段映射对齐 MacCMS：后端 `VideoView` 的 `posterUrl` → `poster`、`countries` → `area`、`vodState` → `remarks`、`content` 去标签后作为简介，人员与分类串按逗号 / 中文逗号 / 斜杠 / 竖线拆分。

生成脚本的现状：

```bash
# 契约 → 客户端（唯一真源 spec/video/openapi/video-public.yaml）
bash scripts/gen-frontend.sh
```

脚本输出到仓库根 `generated/clients/{ts,flutter,kotlin}`（已 gitignore），不会写入 `apps/bieyuan-flutter/lib/api`：Flutter 部分用 `dart-dio` 模板、`pubName=bieyuan_api_client`。因此 `lib/api/` 仍是手写实现，页面只引用手写客户端；迁移到生成物是后续独立步骤。

## 运行与打包 %{#run}%

```bash
cd apps/bieyuan-flutter

flutter pub get
flutter run                     # 连接设备 / 模拟器运行
flutter devices                 # 查看可用设备

# 网关地址默认 https://api.bieyuan.cc，可用 dart-define 覆盖
flutter run --dart-define=API_BASE_URL=http://localhost:8080

flutter build apk --release     # Android APK
flutter build appbundle         # Android AAB
flutter build ios --release     # iOS（需 macOS + Xcode）
flutter build web               # Web 产物
```

Web 产物与 H5 演示站：

```bash
# 仓库根：flutter build web --release --base-href /bieyuan-flutter-h5/ --dart-define=API_BASE_URL=...
pnpm build:flutter:h5

# 部署到 admin 站点子路径 /bieyuan-flutter-h5/
pnpm ship:flutter:h5
```

`scripts/build-flutter-h5.mjs` 固定 `--base-href /bieyuan-flutter-h5/`，网关地址取环境变量 `API_BASE_URL`（默认 `https://api.bieyuan.cc`），产物目录是 `build/web`。

Android release 目前沿用 debug 签名（`android/app/build.gradle.kts` 中标注 TODO），正式发布需替换签名配置。

## 测试 %{#test}%

`test/widget_test.dart` 已提交两个 `RatingStars` 用例：无评分时展示「暂无评分」，有评分时展示五颗星与分数。

```bash
cd apps/bieyuan-flutter
flutter test
flutter analyze
```

可继续补充的方向：路由表解析与 `/playlist/:id` 参数、首页分类 Tab 的保活行为、`MovieApi` 对 `{ code, msg, data }` 的解包与 `ApiException` 抛出、未登录进入收藏片单时的引导跳转。
