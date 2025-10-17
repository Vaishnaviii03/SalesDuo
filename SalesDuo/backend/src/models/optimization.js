const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define('optimization', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asin_id: { type: DataTypes.INTEGER, allowNull: false },
    original_title: DataTypes.TEXT,
    original_bullets: DataTypes.TEXT,
    original_description: DataTypes.TEXT,
    optimized_title: DataTypes.TEXT,
    optimized_bullets: DataTypes.TEXT,
    optimized_description: DataTypes.TEXT,
    suggested_keywords: DataTypes.TEXT,
    model_used: DataTypes.STRING(100),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: false,
    tableName: 'optimization'
  });
