// Test-only transport for the production server. Never contact Engine or a real dealership.
const fetchLocal = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.origin !== "https://eng.orimetrics.com" || request.method !== "GET") {
    throw new Error("Unexpected server request");
  }
  return fetchLocal("http://127.0.0.1:4175" + url.pathname + url.search, {
    headers: request.headers,
    signal: request.signal,
    redirect: "error",
  });
};
