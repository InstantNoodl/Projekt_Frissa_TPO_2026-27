require('dotenv').config()
const express = require("express");
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const usersRouter = require('./routes/users');
const authenticateToken = require('./middleware/auth');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/api/users', usersRouter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api/",authenticateToken,(req, res) => {
  res.send("JWT žeton je veljaven!");
});

app.listen(PORT, '127.0.0.1',() => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
