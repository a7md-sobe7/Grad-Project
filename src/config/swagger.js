const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const env = require('./env');

const definition = {
  openapi: '3.0.0',
  info: {
    title: 'SOKON Backend API',
    version: '1.0.0',
    description: 'REST API documentation for SOKON student housing management platform.',
  },
  servers: [{ url: `http://localhost:${env.port}${env.apiPrefix}` }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
};

const swaggerSpec = swaggerJSDoc({
  definition,
  apis: ['./src/modules/**/*.routes.js', './src/docs/*.js'],
});

function mountSwagger(app) {
  app.get('/openapi.json', (_req, res) => res.json(swaggerSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
}

module.exports = { swaggerSpec, mountSwagger };
