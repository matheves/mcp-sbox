namespace McpSbox.Plugin.Bridge;

using System;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

/// <summary>
/// Minimal localhost HTTP host for the US-001 bridge.
/// This keeps transport concerns outside the bridge/router logic while making
/// the initial handshake and editor status flow reachable over HTTP in the
/// Windows-native V1 topology.
/// </summary>
public sealed class LocalHttpBridgeServer : IDisposable
{
    public const string DefaultPrefix = "http://127.0.0.1:7199/";

    private readonly HttpListener _listener = new();
    private readonly BridgeRequestRouter _router;

    public LocalHttpBridgeServer(BridgeRequestRouter router, string prefix = DefaultPrefix)
    {
        _router = router;
        _listener.Prefixes.Add(prefix);
    }

    public void Start()
    {
        if (_listener.IsListening)
        {
            return;
        }

        _listener.Start();
    }

    public async Task RunAsync(CancellationToken cancellationToken)
    {
        Start();

        while (!cancellationToken.IsCancellationRequested)
        {
            HttpListenerContext context;

            try
            {
                context = await _listener.GetContextAsync();
            }
            catch (HttpListenerException) when (cancellationToken.IsCancellationRequested || !_listener.IsListening)
            {
                break;
            }
            catch (ObjectDisposedException) when (cancellationToken.IsCancellationRequested)
            {
                break;
            }

            await HandleContextAsync(context);
        }
    }

    public void Stop()
    {
        if (_listener.IsListening)
        {
            _listener.Stop();
        }
    }

    public void Dispose()
    {
        Stop();
        _listener.Close();
    }

    private async Task HandleContextAsync(HttpListenerContext context)
    {
        if (!string.Equals(context.Request.HttpMethod, "POST", StringComparison.OrdinalIgnoreCase) ||
            !string.Equals(context.Request.Url?.AbsolutePath, "/bridge", StringComparison.Ordinal))
        {
            context.Response.StatusCode = (int)HttpStatusCode.NotFound;
            context.Response.Close();
            return;
        }

        try
        {
            using var reader = new StreamReader(context.Request.InputStream, context.Request.ContentEncoding);
            var payload = await reader.ReadToEndAsync();
            var responsePayload = _router.Route(payload);

            var bytes = Encoding.UTF8.GetBytes(responsePayload);
            context.Response.StatusCode = (int)HttpStatusCode.OK;
            context.Response.ContentType = "application/json";
            context.Response.ContentEncoding = Encoding.UTF8;
            await context.Response.OutputStream.WriteAsync(bytes, 0, bytes.Length);
            context.Response.Close();
        }
        catch (ArgumentException exception)
        {
            await WriteErrorAsync(context.Response, HttpStatusCode.BadRequest, exception.Message);
        }
        catch (InvalidOperationException exception)
        {
            await WriteErrorAsync(context.Response, HttpStatusCode.NotFound, exception.Message);
        }
    }

    private static async Task WriteErrorAsync(HttpListenerResponse response, HttpStatusCode statusCode, string message)
    {
        var bytes = Encoding.UTF8.GetBytes(message);
        response.StatusCode = (int)statusCode;
        response.ContentType = "text/plain";
        response.ContentEncoding = Encoding.UTF8;
        await response.OutputStream.WriteAsync(bytes, 0, bytes.Length);
        response.Close();
    }
}
