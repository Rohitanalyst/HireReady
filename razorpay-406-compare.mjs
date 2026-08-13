const keyId = process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
for (const [label, url, options] of [
  ["original-get", "https://api.razorpay.com/v1/orders?count=1", { headers: { Authorization: `Basic ${auth}` } }],
  ["get-with-accept", "https://api.razorpay.com/v1/orders?count=1", { headers: { Authorization: `Basic ${auth}`, Accept: "application/json" } }],
]) {
  const response = await fetch(url, options);
  const body = await response.text();
  const headers = {};
  for (const name of ["content-type", "via", "allow", "date"]) headers[name] = response.headers.get(name);
  let parsed = null; try { parsed = JSON.parse(body); } catch {}
  console.log(JSON.stringify({ label, method: "GET", url, headers: { Authorization: "Basic <redacted>", ...(options.headers.Accept ? { Accept: options.headers.Accept } : {}) }, status: response.status, responseHeaders: headers, responseBody: parsed ?? body.slice(0, 1000) }));
}
