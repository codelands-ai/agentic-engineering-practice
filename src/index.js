const express = require('express');
const { PORT } = require('./utils/constants');
const routes = require('./routes');
const { requestLogger } = require('./middleware/request-logger');
const { errorHandler } = require('./middleware/error-handler');

const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(routes);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Taskr API running on port ${PORT}`);
  });
}

module.exports = app;
