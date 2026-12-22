# 上传下载 %{#upload}%

文件上传走独立服务 `bieyuan-file`（端口 9209），业务服务通过 Feign 接口 `RemoteFileService` 调用，不直连文件存储。

## 远程文件接口 %{#remote}%

`RemoteFileService`（`bieyuan-api/bieyuan-api-system`）：

```java
@FeignClient(contextId = "remoteFileService",
             value = ServiceNameConstants.FILE_SERVICE,      // bieyuan-file
             fallbackFactory = RemoteFileFallbackFactory.class)
public interface RemoteFileService
{
    /** 上传文件，返回 SysFile（含 url） */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    R<SysFile> upload(@RequestPart(value = "file") MultipartFile file);

    /** 按文件地址删除 */
    @DeleteMapping(value = "/delete", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    R<Boolean> delete(@RequestParam("fileUrl") String fileUrl);
}
```

服务不可用或调用失败时，`RemoteFileFallbackFactory` 返回 `R.fail("上传文件失败: ...")`，业务侧判空处理，不会抛异常中断主流程。

## 头像上传链路 %{#avatar}%

`SysProfileController.avatar()` 是当前唯一的上传消费方，完整链路：

1. 接收 `avatarfile` 参数（MultipartFile），演示模式拦截；
2. 扩展名校验：只允许 `MimeTypeUtils.IMAGE_EXTENSION`（jpg / png / gif / bmp 等图片格式），否则提示允许的格式列表；
3. `remoteFileService.upload(file)` 调文件服务，失败（`R.fail` 或 data 为空）返回「文件服务异常」；
4. 用返回的 `url` 更新用户头像（`userService.updateUserAvatar`）；
5. 旧头像存在且路径合法时调 `remoteFileService.delete(oldAvatarUrl)` 清理；
6. 返回 `imgUrl` 并 `tokenService.setLoginUser()` 刷新 Redis 会话中的头像。

```java
R<SysFile> fileResult = remoteFileService.upload(file);
if (StringUtils.isNull(fileResult) || StringUtils.isNull(fileResult.getData()))
{
    return error("文件服务异常，请联系管理员");
}
String url = fileResult.getData().getUrl();
```

## 文件服务现状 %{#file-service}%

:::warning 二开差异：bieyuan-file 尚无实现
`bieyuan-file` 目前只有启动类 `BieYuanFileApplication` 与 `application.yml`，**没有实现 `/upload`、`/delete` 端点**；标准若依 Cloud 的 `ruoyi-file`（本地磁盘 / MinIO / FastDFS 通道选择）未迁移。调用 `RemoteFileService` 会命中 Fallback 返回失败。

`application.yml` 已就绪的配置：

- 端口 `9209`，服务名 `bieyuan-file`，Nacos 发现与 Redis 配置同其他服务；
- `spring.servlet.multipart.max-file-size: 20MB`（单文件上限）。

启用文件上传时需要在本模块补实现：接收 MultipartFile、按日期分目录落盘或对接对象存储、生成可预览的 URL（`SysFile.url`），并保持 `/upload`、`/delete` 两个端点与 Feign 契约一致。前端开发代理已预留 `/file/preview/` 转发。
:::

## 相关工具类 %{#utils}%

| 类 | 位置 | 用途 |
| --- | --- | --- |
| `FileUtils` | bieyuan-common-core | 文件名编码、路径校验（`validateFilePath` 防目录穿越）、下载输出 |
| `FileTypeUtils` | bieyuan-common-core | 取扩展名（`getExtension(MultipartFile)`）、按魔数判断文件类型 |
| `MimeTypeUtils` | bieyuan-common-core | 允许的 MIME / 扩展名白名单（默认、图片、媒体、Flash 等常量集） |
| `FileUploadException` 体系 | bieyuan-common-core | 大小超限、文件名超长、非法扩展等异常 |
