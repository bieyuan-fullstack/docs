# Flutter 端 %{#flutter}%

Flutter 端位于 `apps/bieyuan_flutter/`，面向 Android / iOS 双端，接口客户端由 `openapi-generator` 的 `dart-dio` 模板从 `spec/` 生成到 `lib/api/`。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| Flutter / Dart | Dart SDK `>=3.4.0 <4.0.0`，`flutter_lints ^4.0.0` |
| 依赖 | 仅 `flutter`；`dio` / `built_value` 在 `pubspec.yaml` 中注释保留，生成客户端后启用 |
| 页面 | `home_page.dart`、`chart_page.dart`、`movie_detail_page.dart`（结构已就位，数据接入待生成客户端） |
| API | `lib/api/api_client.dart` 为生成物占位（`library;`），执行 `gen-frontend.sh` 后覆盖 |

## 目录与路由 %{#structure}%

```
apps/bieyuan_flutter/
├── pubspec.yaml
└── lib/
    ├── main.dart                 应用入口 + 路由表
    ├── api/
    │   └── api_client.dart       ❌ openapi-generator 生成（dart-dio）
    └── pages/
        ├── home_page.dart        首页：正在热映
        ├── chart_page.dart       榜单
        └── movie_detail_page.dart 电影详情
```

`main.dart` 中的 `BieYuanApp` 使用 `MaterialApp`，主题 `primarySwatch: Colors.green`，路由表：

| 路由 | 页面 | 对应契约 |
| --- | --- | --- |
| `/` | `HomePage` | `spec/chart`（`GET /charts/now_playing`） |
| `/movie-detail` | `MovieDetailPage` | `spec/movie` |
| `/chart` | `ChartPage` | `spec/chart` |

## 组件使用方法 %{#components}%

Flutter 侧组件即 Widget，页面以 `Scaffold` + `AppBar` + 内容区组织：

| Widget | 位置 | 构造参数 | 用途 |
| --- | --- | --- | --- |
| `BieYuanApp` | `lib/main.dart` | `Key? key` | 根组件，注册主题与路由 |
| `HomePage` | `lib/pages/home_page.dart` | `Key? key` | 首页列表（`ListView.builder`，当前 `itemCount: 0`，接入生成客户端后填充） |
| `MovieDetailPage` | `lib/pages/movie_detail_page.dart` | `Key? key` | 电影详情占位页 |
| `ChartPage` | `lib/pages/chart_page.dart` | `Key? key` | 榜单占位页 |

新增页面时按同样结构：`Scaffold(appBar: AppBar(title: Text(...)), body: ...)`，路由统一登记在 `main.dart` 的 `routes` 中；跨页面复用的卡片、评分、海报建议抽到 `lib/widgets/`，props 使用生成模型（如 `Movie`、`ChartEntry`），不手写重复模型。

```dart
// 页面跳转
Navigator.pushNamed(context, '/movie-detail', arguments: movieId);

// 使用生成客户端（执行 gen-frontend.sh 并启用 dio 依赖后）
// final api = MovieApi(ApiClient(basePath: 'http://localhost:8080'));
// final page = await api.chartsNowPlayingGet();
```

## 生成 API 客户端 %{#contract}%

```bash
# 仓库根执行：redocly lint + orval + dart + kotlin
./scripts/gen-frontend.sh
```

其中 Flutter 部分等价于：

```bash
npx --yes @openapitools/openapi-generator-cli generate \
  -i spec/movie/openapi/movie.yaml \
  -g dart-dio \
  -o apps/bieyuan_flutter/lib/api
```

生成后需要：

1. 在 `pubspec.yaml` 启用 `dio`（必要时 `built_value` / `built_collection`）；
2. `flutter pub get`；
3. 在页面中注入网关地址（`http://<网关>:8080`，路径前缀与契约 `servers.url` 对齐）。

## 运行与打包 %{#run}%

```bash
cd apps/bieyuan_flutter

flutter pub get
flutter run                     # 连接设备/模拟器运行
flutter devices                 # 查看可用设备

flutter build apk --release     # Android APK
flutter build appbundle         # Android AAB
flutter build ios --release     # iOS（需 macOS + Xcode 签名）
flutter build web               # 可选：Web 产物
```

## 测试 %{#test}%

`pubspec.yaml` 已声明 `flutter_test` 与 `flutter_lints`，但仓库尚未提交 `test/` 目录。补充测试后执行：

```bash
cd apps/bieyuan_flutter
flutter test
flutter analyze
```

建议的首批测试：`main.dart` 路由表可解析、首页在空数据下正常渲染、生成客户端对 `ChartPage` / `Movie` 的反序列化符合契约。
