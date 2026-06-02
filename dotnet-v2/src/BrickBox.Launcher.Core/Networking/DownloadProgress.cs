namespace BrickBox.Launcher.Core.Networking;

public sealed record DownloadProgress(long BytesReceived, long? TotalBytes);
