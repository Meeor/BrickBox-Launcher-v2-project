namespace BrickBox.Launcher.Core.Networking;

public static class Checksum
{
    public static Task<string> Sha256Async(string path, CancellationToken cancellationToken = default)
    {
        _ = path;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public static Task<bool> VerifySha256Async(
        string path,
        string expectedSha256,
        CancellationToken cancellationToken = default)
    {
        _ = path;
        _ = expectedSha256;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
