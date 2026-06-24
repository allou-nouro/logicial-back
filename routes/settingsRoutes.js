const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.put('/', controller.update);
  return router;
};
