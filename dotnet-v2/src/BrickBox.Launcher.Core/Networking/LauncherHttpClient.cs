namespace BrickBox.Launcher.Core.Networking;

public sealed class LauncherHttpClient
{
    public LauncherHttpClient(HttpClient httpClient)
    {
        _ = httpClient;
    }

    public Task<T> GetJsonAsync<T>(Uri uri, CancellationToken cancellationToken = default)
    {
        _ = uri;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public Task<byte[]> GetBytesAsync(Uri uri, Action<DownloadProgress>? onProgress = null, CancellationToken cancellationToken = default)
    {
        _ = uri;
        _ = onProgress;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public Task DownloadFileAsync(
        Uri uri,
        string destination,
        Action<DownloadProgress>? onProgress = null,
        CancellationToken cancellationToken = default)
    {
        _ = uri;
        _ = destination;
        _ = onProgress;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public Task DownloadFileAndVerifySha256Async(
        Uri uri,
        string destination,
        string expectedSha256,
        Action<DownloadProgress>? onProgress = null,
        CancellationToken cancellationToken = default)
    {
        _ = uri;
        _ = destination;
        _ = expectedSha256;
        _ = onProgress;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
