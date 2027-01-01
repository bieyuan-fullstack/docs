# Upload and Download %{#upload}%

File uploads go through an independent service `bieyuan-file` (port 9209); business services call it through the Feign interface `RemoteFileService` and never connect to the file storage directly.

## Remote File Interface %{#remote}%

`RemoteFileService` (`bieyuan-api/bieyuan-api-system`):

```java
@FeignClient(contextId = "remoteFileService",
             value = ServiceNameConstants.FILE_SERVICE,      // bieyuan-file
             fallbackFactory = RemoteFileFallbackFactory.class)
public interface RemoteFileService
{
    /** Upload a file, returns SysFile (including url) */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    R<SysFile> upload(@RequestPart(value = "file") MultipartFile file);

    /** Delete by file URL */
    @DeleteMapping(value = "/delete", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    R<Boolean> delete(@RequestParam("fileUrl") String fileUrl);
}
```

When the service is unavailable or a call fails, `RemoteFileFallbackFactory` returns `R.fail("上传文件失败: ...")`; the business side handles the null check, so no exception is thrown to interrupt the main flow.

## Avatar Upload Flow %{#avatar}%

`SysProfileController.avatar()` is currently the only upload consumer. The complete flow:

1. Receives the `avatarfile` parameter (MultipartFile); blocked in demo mode;
2. Extension validation: only `MimeTypeUtils.IMAGE_EXTENSION` (jpg / png / gif / bmp and other image formats) is allowed, otherwise the list of allowed formats is returned;
3. `remoteFileService.upload(file)` calls the file service; on failure (`R.fail` or empty data) it returns "file service exception";
4. Uses the returned `url` to update the user avatar (`userService.updateUserAvatar`);
5. If an old avatar exists and its path is valid, calls `remoteFileService.delete(oldAvatarUrl)` to clean it up;
6. Returns `imgUrl` and calls `tokenService.setLoginUser()` to refresh the avatar in the Redis session.

```java
R<SysFile> fileResult = remoteFileService.upload(file);
if (StringUtils.isNull(fileResult) || StringUtils.isNull(fileResult.getData()))
{
    return error("文件服务异常，请联系管理员");
}
String url = fileResult.getData().getUrl();
```

## File Service Status %{#file-service}%

:::warning Customization difference: bieyuan-file has no implementation yet
`bieyuan-file` currently only has the bootstrap class `BieYuanFileApplication` and `application.yml`, and **does not implement the `/upload` and `/delete` endpoints**; the standard RuoYi Cloud `ruoyi-file` (local disk / MinIO / FastDFS channel selection) has not been migrated. Calling `RemoteFileService` hits the Fallback and returns a failure.

`application.yml` configurations already in place:

- Port `9209`, service name `bieyuan-file`, Nacos discovery and Redis configuration the same as other services;
- `spring.servlet.multipart.max-file-size: 20MB` (single file limit).

To enable file upload, the implementation must be added in this module: receive the MultipartFile, store it to disk in date-based directories or integrate with object storage, generate a previewable URL (`SysFile.url`), and keep the `/upload` and `/delete` endpoints consistent with the Feign contract. The frontend development proxy has already reserved `/file/preview/` forwarding.
:::

## Related Utility Classes %{#utils}%

| Class | Location | Purpose |
| --- | --- | --- |
| `FileUtils` | bieyuan-common-core | File name encoding, path validation (`validateFilePath` prevents directory traversal), download output |
| `FileTypeUtils` | bieyuan-common-core | Gets the extension (`getExtension(MultipartFile)`), determines the file type by magic number |
| `MimeTypeUtils` | bieyuan-common-core | Allowed MIME / extension whitelist (default, image, media, Flash and other constant sets) |
| `FileUploadException` hierarchy | bieyuan-common-core | Exceptions such as size overflow, file name too long, illegal extension |
