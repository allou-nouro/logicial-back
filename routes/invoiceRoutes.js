const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.post('/', controller.create);
  return router;
};
