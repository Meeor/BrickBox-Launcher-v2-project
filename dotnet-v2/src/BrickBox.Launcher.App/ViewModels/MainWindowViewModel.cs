using BrickBox.Launcher.Core.Configuration;
using BrickBox.Launcher.Core.Runtime;
using CommunityToolkit.Mvvm.ComponentModel;

namespace BrickBox.Launcher.App.ViewModels;

public sealed partial class MainWindowViewModel : ObservableObject
{
    public MainWindowViewModel(
        LauncherPaths paths,
        LauncherProfile profile,
        ServerConfig serverConfig,
        LauncherUserConfig userConfig,
        string serverConfigPath,
        string userConfigPath)
    {
        _ = paths;
        _ = profile;
        _ = serverConfig;
        _ = userConfig;
        _ = serverConfigPath;
        _ = userConfigPath;

        // ***** REDACTED FOR PUBLIC PORTFOLIO *****
        // UI state mapping, launch readiness rules, and config summaries are removed.
        StatusText = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        VersionText = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        LogPath = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        LockPath = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        LoginMode = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        MinecraftPolicy = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        ServerConfigPath = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        UserConfigPath = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        ServerEndpoint = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        RamText = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
        LoaderText = "***** REDACTED FOR PUBLIC PORTFOLIO *****";
    }

    [ObservableProperty]
    private string statusText;

    [ObservableProperty]
    private string versionText;

    [ObservableProperty]
    private string logPath;

    [ObservableProperty]
    private string lockPath;

    [ObservableProperty]
    private string loginMode;

    [ObservableProperty]
    private string minecraftPolicy;

    [ObservableProperty]
    private string serverConfigPath;

    [ObservableProperty]
    private string userConfigPath;

    [ObservableProperty]
    private string serverEndpoint;

    [ObservableProperty]
    private string ramText;

    [ObservableProperty]
    private string loaderText;
}
