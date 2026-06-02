namespace BrickBox.Launcher.Core.Configuration;

public static class LauncherProfileProvider
{
    public static LauncherProfile LoadDefault()
    {
        return LauncherProfile.CreateDefault();
    }
}
