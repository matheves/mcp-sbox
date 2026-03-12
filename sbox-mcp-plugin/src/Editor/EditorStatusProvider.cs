namespace McpSbox.Plugin.Editor;

using System;
using McpSbox.Plugin.Bridge;

/// <summary>
/// Single boundary for volatile S&box editor-state lookups.
/// Replace the placeholder values here with real editor API reads when wiring
/// the first live implementation.
/// </summary>
public sealed class EditorStatusProvider
{
    public EditorStatusResult GetCurrentStatus()
    {
        var projectPath = Environment.GetEnvironmentVariable("SBOX_PROJECT_PATH");
        var activeScenePath = Environment.GetEnvironmentVariable("SBOX_ACTIVE_SCENE_PATH");
        var playMode = Environment.GetEnvironmentVariable("SBOX_PLAY_MODE") ?? "stopped";
        var projectLoaded = ParseBool(Environment.GetEnvironmentVariable("SBOX_PROJECT_LOADED"));

        return new EditorStatusResult(
            EditorRunning: true,
            ProjectLoaded: projectLoaded || !string.IsNullOrWhiteSpace(projectPath),
            ProjectPath: projectPath,
            ActiveScenePath: activeScenePath,
            PlayMode: playMode
        );
    }

    private static bool ParseBool(string? value)
    {
        return string.Equals(value, "1", StringComparison.OrdinalIgnoreCase)
            || string.Equals(value, "true", StringComparison.OrdinalIgnoreCase)
            || string.Equals(value, "yes", StringComparison.OrdinalIgnoreCase);
    }
}
