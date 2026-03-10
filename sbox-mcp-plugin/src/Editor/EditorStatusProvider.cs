namespace McpSbox.Plugin.Editor;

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
        return new EditorStatusResult(
            EditorRunning: true,
            ProjectLoaded: false,
            ProjectPath: null,
            ActiveScenePath: null,
            PlayMode: "stopped"
        );
    }
}
