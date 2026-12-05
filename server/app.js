require('dotenv').config()
const express = require("express");
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const usersRouter = require('./routes/users');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/api/users', usersRouter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.send("Hello, Express!");
});

app.listen(PORT, '127.0.0.1',() => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
