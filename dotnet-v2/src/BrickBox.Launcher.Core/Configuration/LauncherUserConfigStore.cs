using BrickBox.Launcher.Core.Runtime;

namespace BrickBox.Launcher.Core.Configuration;

public sealed class LauncherUserConfigStore
{
    public LauncherUserConfigStore(LauncherPaths paths, LauncherProfile profile)
    {
        _ = paths;
        _ = profile;
    }

    public string ConfigPath => "***** REDACTED FOR PUBLIC PORTFOLIO *****";

    public Task<LauncherUserConfig> LoadOrCreateAsync(CancellationToken cancellationToken = default)
    {
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        // Local configuration loading, fallback, and persistence are removed.
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public Task SaveAsync(LauncherUserConfig config, CancellationToken cancellationToken = default)
    {
        _ = config;
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
