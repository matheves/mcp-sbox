namespace McpSbox.Plugin.Bridge;

using System.Collections.Generic;

/// <summary>
/// Minimal local bridge host scaffold for US-001.
/// The real transport implementation should stay local-only and expose
/// handshake plus editor status before any richer bridge features are added.
/// </summary>
public sealed class LocalBridgeHost
{
    public const string ProtocolVersion = "1.0";

    private readonly SessionRegistry _sessions;
    private readonly Editor.EditorStatusProvider _statusProvider;

    public LocalBridgeHost(SessionRegistry sessions, Editor.EditorStatusProvider statusProvider)
    {
        _sessions = sessions;
        _statusProvider = statusProvider;
    }

    public HandshakeResponse Handshake(HandshakeRequest request)
    {
        if (request.ProtocolVersion != ProtocolVersion)
        {
            return new HandshakeResponse(
                request.RequestId,
                false,
                null,
                new BridgeError(
                    "UNSUPPORTED_PROTOCOL",
                    "Protocol version is not supported.",
                    new Dictionary<string, string>
                    {
                        ["supportedProtocolVersion"] = ProtocolVersion,
                        ["receivedProtocolVersion"] = request.ProtocolVersion,
                    }
                )
            );
        }

        var sessionId = _sessions.CreateSession();

        return new HandshakeResponse(
            request.RequestId,
            true,
            new HandshakeResult(
                sessionId,
                ProtocolVersion,
                "0.1.0",
                new EditorIdentity("sbox", "unknown")
            ),
            null
        );
    }

    public EditorStatusResponse GetStatus(EditorStatusRequest request)
    {
        if (!_sessions.IsValid(request.SessionId))
        {
            return new EditorStatusResponse(
                request.RequestId,
                false,
                null,
                new BridgeError("BAD_SESSION", "Session is invalid or expired.", null)
            );
        }

        return new EditorStatusResponse(
            request.RequestId,
            true,
            _statusProvider.GetCurrentStatus(),
            null
        );
    }
}

public sealed record HandshakeRequest(string RequestId, string ClientName, string ClientVersion, string ProtocolVersion);
public sealed record EditorStatusRequest(string RequestId, string SessionId);
public sealed record EditorIdentity(string Name, string Version);
public sealed record HandshakeResult(string SessionId, string ProtocolVersion, string PluginVersion, EditorIdentity Editor);
public sealed record EditorStatusResult(bool EditorRunning, bool ProjectLoaded, string? ProjectPath, string? ActiveScenePath, string PlayMode);
public sealed record BridgeError(string Code, string Message, IReadOnlyDictionary<string, string>? Data);
public sealed record HandshakeResponse(string RequestId, bool Ok, HandshakeResult? Result, BridgeError? Error);
public sealed record EditorStatusResponse(string RequestId, bool Ok, EditorStatusResult? Result, BridgeError? Error);
