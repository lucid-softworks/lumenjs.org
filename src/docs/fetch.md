The runtime provides global `fetch`, `Request`, `Response` and `Headers` objects. A client script can use top-level `await` inside an ES module.

## Read JSON

Start the [HTTP server example](/docs/http). Save the following as `client.mjs` and run `lumen client.mjs` from another terminal.

```javascript
const response = await fetch("http://127.0.0.1:3847/health");
if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}
const data = await response.json();
console.log(data.ok);
```

The client prints `true`. Change the path to `/missing` to exercise the error branch.

## Handle failures

An HTTP error such as 404 still gives you a response. Check `response.ok` before parsing the body. Network failures reject the promise, so use `try` and `catch` when the server may be unavailable.

## HTTPS and bodies

The client uses HTTP/1.1. HTTPS depends on the system OpenSSL installation. Use `response.text()` for a text payload and `response.json()` for JSON. The current implementation buffers response bodies.
