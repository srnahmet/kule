import assert from "node:assert/strict";
const origin = "https://srnahmet.github.io";
for (const route of ["kule","demo"]) {
  const url = new URL("/api/" + route, process.env.API);
  const headers = {origin, "Content-Type":"application/json"};
  const pre = await fetch(url,{method:"OPTIONS",headers:{origin,"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"authorization,content-type"}});
  assert.equal(pre.headers.get("access-control-allow-origin"),origin);
  const response = await fetch(url,{method:"POST",headers,body:JSON.stringify({action:"create",config:{}})});
  assert.equal(response.headers.get("access-control-allow-origin"),origin);
  assert.equal(response.status,200,route);
  const data = await response.json();
  assert.ok(data.room && data.token);
  console.log(route, "OK");
}
