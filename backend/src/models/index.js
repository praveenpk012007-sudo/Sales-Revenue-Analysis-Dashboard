const UserFactory = require('./User');
const SaleFactory = require('./Sale');

let models = {
  User: null,
  Sale: null
};

function initModels(sequelize) {
  models.User = UserFactory(sequelize);
  models.Sale = SaleFactory(sequelize);
  return models;
}

module.exports = {
  initModels,
  getModels: () => models
};
