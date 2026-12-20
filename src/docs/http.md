Use `Lumen.serve(handler, options)` to listen for HTTP requests. The global name starts with a capital **L**. This API requires the runtime.

## Handle requests

The handler receives a `Request` and returns a `Response`. Use the URL pathname and HTTP method to select a route. Save this as `api.mjs` and run `lumen api.mjs`.

```javascript
Lumen.serve(
  (request) => {
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/health") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
  { hostname: "127.0.0.1", port: 3847 },
);
```

## Test the routes

Use a second terminal to inspect the status, headers and response body. The first request should return 200 and the second 404.

```bash
curl -i http://127.0.0.1:3847/health
curl -i http://127.0.0.1:3847/missing
```

## Listener options

- `hostname` sets the interface to bind. The loopback address `127.0.0.1` keeps the listener local.
- `port` sets the TCP port. Stop other examples using the same port before starting this one.

## Current limits

The server handles HTTP/1.1 with buffered bodies and closes the connection after a response. It does not terminate TLS. See the [Hono example](https://github.com/lucid-softworks/lumen/tree/main/examples/hono-app) for a router that uses the same handler interface.
