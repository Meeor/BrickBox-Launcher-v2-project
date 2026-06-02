namespace BrickBox.Launcher.Core.Configuration;

public sealed record ServerConfig
{
    public int SchemaVersion { get; init; }
    public bool Enable { get; init; } = true;
    public string? UpdatedAt { get; init; }
    public string Version { get; init; } = string.Empty;
    public LoaderConfig? Loader { get; init; }
    public string FilesBaseUrl { get; init; } = string.Empty;
    public string ModsFile { get; init; } = string.Empty;
    public string ResourcepacksFile { get; init; } = string.Empty;
    public string ShaderpacksFile { get; init; } = string.Empty;
    public string? Shaderpack { get; init; }
    public IReadOnlyList<string> Resourcepacks { get; init; } = Array.Empty<string>();
    public IReadOnlyDictionary<string, string> Options { get; init; } = new Dictionary<string, string>();
    public ServerAddress? Server { get; init; }
    public int? RamMb { get; init; }
    public IReadOnlyList<string> JvmArgs { get; init; } = Array.Empty<string>();
    public string? RequiredJavaVersion { get; init; }
}

public sealed record LoaderConfig
{
    public string Type { get; init; } = string.Empty;
    public string Version { get; init; } = string.Empty;
}

public sealed record ServerAddress
{
    public string Host { get; init; } = string.Empty;
    public int? Port { get; init; }
}
