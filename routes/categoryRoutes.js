const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  return router;
};
