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
    private readonly ConcurrentDictionary<string, DateTimeOffset> _sessions = new();

    public string CreateSession()
    {
        var sessionId = Guid.NewGuid().ToString("D");
        _sessions[sessionId] = DateTimeOffset.UtcNow;
        return sessionId;
    }

    public bool IsValid(string sessionId)
    {
        return !string.IsNullOrWhiteSpace(sessionId) && _sessions.ContainsKey(sessionId);
    }

    public void InvalidateAll()
    {
        _sessions.Clear();
    }
}
