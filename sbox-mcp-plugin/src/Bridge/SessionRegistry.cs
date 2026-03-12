namespace McpSbox.Plugin.Bridge;

using System;
using System.Collections.Concurrent;

/// <summary>
/// Process-local session cache for US-001.
/// Sessions are intentionally simple for the first slice and can be replaced
/// with stronger lifecycle controls once more bridge commands exist.
/// </summary>
public sealed class SessionRegistry
{
    private static readonly TimeSpan SessionTtl = TimeSpan.FromMinutes(30);

    private readonly ConcurrentDictionary<string, DateTimeOffset> _sessions = new();

    public string CreateSession()
    {
        var sessionId = Guid.NewGuid().ToString("D");
        _sessions[sessionId] = DateTimeOffset.UtcNow;
        return sessionId;
    }

    public bool IsValid(string sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return false;
        }

        if (!_sessions.TryGetValue(sessionId, out var createdAt))
        {
            return false;
        }

        if (DateTimeOffset.UtcNow - createdAt > SessionTtl)
        {
            _sessions.TryRemove(sessionId, out _);
            return false;
        }

        return true;
    }

    public void InvalidateAll()
    {
        _sessions.Clear();
    }
}
