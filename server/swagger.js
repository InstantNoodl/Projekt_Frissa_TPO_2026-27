const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Frissa API',
            version: '1.0.0',
            description: 'Frissa API dokumentacija'
        },
        servers: [
            {
                url: '/api',
                description: 'API server'
            }
        ]
    },
    apis: ['./routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;