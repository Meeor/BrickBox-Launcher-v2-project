namespace BrickBox.Launcher.Core.Configuration;

public sealed record LauncherProfile(
    LauncherSection Launcher,
    UiSection Ui,
    PathsSection Paths,
    ServerSection Server,
    LocalSection Local)
{
    public static LauncherProfile CreateDefault()
    {
        return new LauncherProfile(
            new LauncherSection("brickbox", "BrickBox Launcher", "1.2"),
            new UiSection("256.png", "splash/BrickBox.png", "BrickBox Launcher"),
            new PathsSection("BrickBox", "gui", "gui-resources", "logs"),
            new ServerSection(
                "https://example.invalid/launcher-test",
                new ServerEndpoints("/config.json", "/gui.json", "/gui-resource.json"),
                new ServerFileIndexes("mods.json", "resourcepacks.json", "shaderpacks.json")),
            new LocalSection("config.json", "launcher_config.json"));
    }
}

public sealed record LauncherSection(
    string Id,
    string Name,
    string VersionLabel);

public sealed record UiSection(
    string IconPath,
    string SplashImage,
    string SplashFallbackText);

public sealed record PathsSection(
    string DataRootName,
    string GuiFolderName,
    string GuiResourceFolderName,
    string LogFolderName);

public sealed record ServerSection(
    string BaseUrl,
    ServerEndpoints Endpoints,
    ServerFileIndexes FileIndexes);

public sealed record ServerEndpoints(
    string Config,
    string Gui,
    string GuiResource);

public sealed record ServerFileIndexes(
    string Mods,
    string Resourcepacks,
    string Shaderpacks);

public sealed record LocalSection(
    string ConfigFileName,
    string LauncherConfigFileName);
