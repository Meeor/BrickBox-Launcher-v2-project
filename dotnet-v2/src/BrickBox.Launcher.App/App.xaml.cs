using BrickBox.Launcher.App.ViewModels;
using BrickBox.Launcher.Core.Configuration;
using BrickBox.Launcher.Core.Networking;
using BrickBox.Launcher.Core.Runtime;
using Serilog;
using System.IO;
using System.Net.Http;
using System.Windows;

namespace BrickBox.Launcher.App;

public partial class App : Application
{
    private SingleInstanceGuard? singleInstanceGuard;

    protected override async void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);

        var profile = LauncherProfileProvider.LoadDefault();
        var paths = LauncherPaths.Create(profile);
        paths.EnsureCreated();

        Log.Logger = new LoggerConfiguration()
            .MinimumLevel.Information()
            .WriteTo.File(
                paths.LauncherLogFile,
                rollingInterval: RollingInterval.Day,
                retainedFileCountLimit: 14,
                shared: true)
            .CreateLogger();

        Log.Information("BrickBox Launcher v2 starting");

        singleInstanceGuard = new SingleInstanceGuard(paths.LockFile);
        if (!singleInstanceGuard.TryAcquire())
        {
            Log.Warning("중복 실행으로 인해 BrickBox Launcher v2를 종료합니다.");
            MessageBox.Show(
                "BrickBox Launcher가 이미 실행 중입니다.",
                LauncherConstants.ApplicationName,
                MessageBoxButton.OK,
                MessageBoxImage.Information);
            Shutdown(1);
            return;
        }

        ServerConfig serverConfig;
        LauncherUserConfig userConfig;
        string serverConfigPath;
        string userConfigPath;

        try
        {
            using var httpClient = new HttpClient
            {
                Timeout = TimeSpan.FromMinutes(5)
            };
            var launcherHttpClient = new LauncherHttpClient(httpClient);
            var serverConfigService = new ServerConfigService(launcherHttpClient, profile, paths);
            serverConfig = await serverConfigService.DownloadAndLoadAsync();
            serverConfigPath = serverConfigService.LocalConfigPath;

            var userConfigStore = new LauncherUserConfigStore(paths, profile);
            userConfig = await userConfigStore.LoadOrCreateAsync();
            userConfigPath = userConfigStore.ConfigPath;

            Log.Information(
                "Server config loaded. MinecraftVersion={MinecraftVersion}, Loader={LoaderType}, ConfigPath={ConfigPath}",
                serverConfig.Version,
                serverConfig.Loader?.Type ?? "none",
                serverConfigPath);
        }
        catch (ServerConfigSchemaVersionException ex)
        {
            Log.Error(
                ex,
                "서버 config.json schemaVersion 불일치. Actual={Actual}, Expected={Expected}",
                ex.ActualVersion,
                ex.ExpectedVersion);
            MessageBox.Show(ex.Message, LauncherConstants.ApplicationName, MessageBoxButton.OK, MessageBoxImage.Error);
            Shutdown(1);
            return;
        }
        catch (LauncherConfigurationException ex)
        {
            Log.Error(ex, "런처 설정 로드 실패");
            MessageBox.Show(ex.Message, LauncherConstants.ApplicationName, MessageBoxButton.OK, MessageBoxImage.Error);
            Shutdown(1);
            return;
        }
        catch (Exception ex) when (ex is HttpRequestException or IOException or TaskCanceledException)
        {
            Log.Error(ex, "서버 config.json 다운로드 실패");
            MessageBox.Show(
                "서버 설정을 불러오지 못했습니다. 네트워크 상태를 확인한 뒤 다시 실행해 주세요.",
                LauncherConstants.ApplicationName,
                MessageBoxButton.OK,
                MessageBoxImage.Error);
            Shutdown(1);
            return;
        }

        var mainWindow = new MainWindow
        {
            DataContext = new MainWindowViewModel(paths, profile, serverConfig, userConfig, serverConfigPath, userConfigPath)
        };

        mainWindow.Show();
    }

    protected override void OnExit(ExitEventArgs e)
    {
        Log.Information("BrickBox Launcher v2 exiting");
        singleInstanceGuard?.Dispose();
        Log.CloseAndFlush();

        base.OnExit(e);
    }
}
