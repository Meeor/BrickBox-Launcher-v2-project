namespace BrickBox.Launcher.Core.Runtime;

public sealed class SingleInstanceGuard : IDisposable
{
    public SingleInstanceGuard(string lockFile)
    {
        _ = lockFile;
    }

    public bool TryAcquire()
    {
        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        // Single-instance lock behavior is removed.
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public void Dispose()
    {
        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
}
