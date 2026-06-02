namespace BrickBox.Launcher.Core.Networking;

public sealed class Downloader
{
    private readonly LauncherHttpClient httpClient;

    public Downloader(LauncherHttpClient httpClient)
    {
        this.httpClient = httpClient;
    }

    public Task DownloadFileAsync(
        Uri uri,
        string destination,
        Action<DownloadProgress>? onProgress = null,
        CancellationToken cancellationToken = default)
    {
        return httpClient.DownloadFileAsync(uri, destination, onProgress, cancellationToken);
    }

    public Task DownloadFileAndVerifySha256Async(
        Uri uri,
        string destination,
        string expectedSha256,
        Action<DownloadProgress>? onProgress = null,
        CancellationToken cancellationToken = default)
    {
        return httpClient.DownloadFileAndVerifySha256Async(uri, destination, expectedSha256, onProgress, cancellationToken);
    }
}
