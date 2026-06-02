namespace BrickBox.Launcher.Core.Configuration;

public sealed record LauncherUserConfig
{
    public int MaxRamMb { get; init; } = 4096;
    public string? Username { get; init; }
    public string? Uuid { get; init; }
    public string? CredentialKey { get; init; }
}
