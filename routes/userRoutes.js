const express = require('express');

module.exports = function (controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.post('/', controller.create);
  router.post('/login', controller.login);
  router.post('/change-password', controller.changePassword);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.delete);
  return router;
};
