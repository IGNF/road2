const assert = require('assert');
const { once } = require('events');
const express = require('express');
const simpleRouter = require('../../../../src/js/apis/simple/1.0.0');

describe('Simple API OpenAPI documentation', function() {
  for (const prefix of ['/simple/1.0.0', '/navigation', '/private/navigation']) {
    it(`loads the specification under ${prefix}`, async function() {
      const app = express();
      app.use(prefix, simpleRouter);
      const server = app.listen(0, '127.0.0.1');

      try {
        await once(server, 'listening');
        const pageUrl = `http://127.0.0.1:${server.address().port}${prefix}/openapi/`;
        const page = await fetch(pageUrl);
        assert.strictEqual(page.status, 200);

        const init = await fetch(new URL('swagger-ui-init.js', pageUrl));
        assert.strictEqual(init.status, 200);
        const script = await init.text();
        const options = script.match(/var options = ([\s\S]*?);\s*\n/);
        assert.ok(options, 'Swagger UI initialization options are missing');
        const specificationUrl = JSON.parse(options[1]).customOptions.url;

        const url = new URL(specificationUrl, pageUrl);
        assert.strictEqual(url.pathname, `${prefix}/openapi/swagger.json`);
        const specification = await fetch(url);
        assert.strictEqual(specification.status, 200);
        assert.ok((await specification.json()).openapi);
      } finally {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      }
    });
  }
});
