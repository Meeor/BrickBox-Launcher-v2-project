using BrickBox.Launcher.Core.Networking;
using BrickBox.Launcher.Core.Runtime;

namespace BrickBox.Launcher.Core.Configuration;

public sealed class ServerConfigService
{
    public ServerConfigService(LauncherHttpClient httpClient, LauncherProfile profile, LauncherPaths paths)
    {
        _ = httpClient;
        _ = profile;
        _ = paths;
    }

    public string LocalConfigPath => "***** REDACTED FOR PUBLIC PORTFOLIO *****";

    public Task<ServerConfig> DownloadAndLoadAsync(CancellationToken cancellationToken = default)
    {
        _ = cancellationToken;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        // Production config loading, validation, fallback policy, and local
        // persistence are intentionally removed.
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }

    public Uri BuildServerUri(string endpoint)
    {
        _ = endpoint;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        throw new NotSupportedException("***** REDACTED FOR PUBLIC PORTFOLIO *****");
    }
}
