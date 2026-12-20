Build a small HTTP server with the [Lumen runtime](/docs/installation). You only need one JavaScript file and two terminals.

## Create a server

Save the following code as `server.mjs`. The handler reads the URL of each incoming request and returns a web-standard `Response`.

```javascript
Lumen.serve(
  (request) => {
    const url = new URL(request.url);
    return new Response(`Hello from ${url.pathname}!`);
  },
  { hostname: "127.0.0.1", port: 3847 },
);
```

## Start the runtime

In the directory containing the file, run the server.

```bash
lumen server.mjs
```

The process keeps running while the listener is open. If the port is already in use, choose another port in the file and use that number in the next step.

## Make a request

In a second terminal, request the path `/hello`.

```bash
curl http://127.0.0.1:3847/hello
```

You should see `Hello from /hello!`. Try a different path, then press **Ctrl+C** in the first terminal to stop the server.

## Next steps

Add a [JSON route and a 404 response](/docs/http) or [fetch data](/docs/fetch) from this server with a JavaScript client.
