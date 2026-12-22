export async function onRequestGet() {
  const source = "https://models.codelove.in/models/military-male-01.glb";
  const upstream = await fetch(source, {
    headers: { "Accept": "model/gltf-binary, application/octet-stream, */*" }
  });
  if (!upstream.ok) {
    return new Response("Upstream model unavailable: " + upstream.status, {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  const headers = new Headers();
  headers.set("Content-Type", "model/gltf-binary");
  headers.set("Cache-Control", "public, max-age=3600");
  headers.set("Access-Control-Allow-Origin", "*");
  return new Response(upstream.body, { status: 200, headers });
}
