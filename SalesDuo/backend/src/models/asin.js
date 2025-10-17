const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define('asin', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asin: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: false,
    tableName: 'asin'
  });
