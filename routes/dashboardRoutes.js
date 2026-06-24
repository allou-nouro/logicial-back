const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getStats);
  router.get('/low-stock', controller.getLowStock);
  router.get('/recent-invoices', controller.getRecentInvoices);
  return router;
};
