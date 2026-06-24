const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.post('/', controller.create);
  router.put('/:id/pay', controller.pay);
  return router;
};
