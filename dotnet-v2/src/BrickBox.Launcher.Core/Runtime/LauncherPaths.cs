namespace BrickBox.Launcher.Core.Runtime;

using BrickBox.Launcher.Core.Configuration;

public sealed record LauncherPaths(
    string AppDataDirectory,
    string LogsDirectory,
    string LauncherLogFile,
    string MinecraftLogFile,
    string LockFile)
{
    public static LauncherPaths CreateDefault()
    {
        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public static LauncherPaths Create(LauncherProfile profile)
    {
        _ = profile;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        // Runtime directory policy, log layout, and lock-file paths are removed.
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public void EnsureCreated()
    {
        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
