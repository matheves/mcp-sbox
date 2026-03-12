namespace McpSbox.Plugin.Bridge;

using System;
using System.Text.Json;

/// <summary>
/// Transport-agnostic JSON router for US-001.
/// The current Windows-native HTTP host delegates raw payload handling to this
/// router so transport concerns stay outside the bridge logic.
/// </summary>
public sealed class BridgeRequestRouter
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly LocalBridgeHost _bridgeHost;

    public BridgeRequestRouter(LocalBridgeHost bridgeHost)
    {
        _bridgeHost = bridgeHost;
    }

    public string Route(string payload)
    {
        if (string.IsNullOrWhiteSpace(payload))
        {
            throw new ArgumentException("Bridge payload cannot be empty.", nameof(payload));
        }

        using var document = JsonDocument.Parse(payload);
        var root = document.RootElement;
        var method = root.GetProperty("method").GetString();

        return method switch
        {
            "handshake" => RouteHandshake(root),
            "editor.get_status" => RouteEditorStatus(root),
            _ => throw new InvalidOperationException($"Unsupported bridge method '{method}'."),
        };
    }

    private string RouteHandshake(JsonElement root)
    {
        var requestId = RequiredString(root, "requestId");
        var parameters = root.GetProperty("params");

        var request = new HandshakeRequest(
            requestId,
            RequiredString(parameters, "clientName"),
            RequiredString(parameters, "clientVersion"),
            RequiredString(parameters, "protocolVersion")
        );

        var response = _bridgeHost.Handshake(request);
        return JsonSerializer.Serialize(response, JsonOptions);
    }

    private string RouteEditorStatus(JsonElement root)
    {
        var requestId = RequiredString(root, "requestId");
        var parameters = root.GetProperty("params");

        var request = new EditorStatusRequest(
            requestId,
            RequiredString(parameters, "sessionId")
        );

        var response = _bridgeHost.GetStatus(request);
        return JsonSerializer.Serialize(response, JsonOptions);
    }

    private static string RequiredString(JsonElement element, string propertyName)
    {
        if (!element.TryGetProperty(propertyName, out var property))
        {
            throw new ArgumentException($"Missing required property '{propertyName}'.", nameof(element));
        }

        var value = property.GetString();
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new ArgumentException($"Property '{propertyName}' cannot be empty.", nameof(element));
        }

        return value;
    }
}
