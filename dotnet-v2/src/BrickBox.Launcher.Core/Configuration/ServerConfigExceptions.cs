namespace BrickBox.Launcher.Core.Configuration;

public class LauncherConfigurationException : Exception
{
    public LauncherConfigurationException(string message)
        : base(message)
    {
    }

    public LauncherConfigurationException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}

public sealed class ServerConfigSchemaVersionException : LauncherConfigurationException
{
    public ServerConfigSchemaVersionException(int actualVersion, int expectedVersion)
        : base("런처 설정 형식이 현재 런처 버전과 맞지 않습니다. 최신 런처로 업데이트해 주세요.")
    {
        ActualVersion = actualVersion;
        ExpectedVersion = expectedVersion;
    }

    public int ActualVersion { get; }
    public int ExpectedVersion { get; }
}

public sealed class ServerConfigDisabledException : LauncherConfigurationException
{
    public ServerConfigDisabledException()
        : base("현재 BrickBox Launcher를 사용할 수 없습니다. 잠시 후 다시 실행해 주세요.")
    {
    }
}
