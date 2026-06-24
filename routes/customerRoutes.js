const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.get('/:id/invoices', controller.getInvoices);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  return router;
};
