import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'CampusCare University IT Helpdesk API',
      version: '1.0.0',
      description:
        'Production REST API for CampusCare (Aditya University — HACKNOW 2026). Includes Incident Management, CampusPulse, Deterministic Duplicate Ticket Linking, Workload-Weighted SLA Risk Center, Problem Management, Knowledge Base, Service Catalog, and Management Analytics.',
    },
    servers: [
      { url: '/api/v1', description: 'API v1' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
});
