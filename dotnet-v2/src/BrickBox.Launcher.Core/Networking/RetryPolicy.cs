namespace BrickBox.Launcher.Core.Networking;

public static class RetryPolicy
{
    public const int DefaultMaxRetries = 0;

    public static Task<T> WithRetryAsync<T>(
        Func<CancellationToken, Task<T>> action,
        int maxRetries = DefaultMaxRetries,
        CancellationToken cancellationToken = default)
    {
        _ = action;
        _ = maxRetries;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public static Task WithRetryAsync(
        Func<CancellationToken, Task> action,
        int maxRetries = DefaultMaxRetries,
        CancellationToken cancellationToken = default)
    {
        _ = action;
        _ = maxRetries;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
