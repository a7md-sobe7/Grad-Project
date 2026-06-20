const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const { swaggerSpec } = require('../config/swagger');

const jsonOut = path.resolve(process.cwd(), 'openapi.json');
const yamlOut = path.resolve(process.cwd(), 'openapi.yaml');

fs.writeFileSync(jsonOut, JSON.stringify(swaggerSpec, null, 2));
fs.writeFileSync(yamlOut, YAML.stringify(swaggerSpec));

console.log(`OpenAPI JSON spec written to ${jsonOut}`);
console.log(`OpenAPI YAML spec written to ${yamlOut}`);
