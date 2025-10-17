const { Sequelize } = require('sequelize');
const AsinModelDef = require('../models/asin');
const OptimizationModelDef = require('../models/optimization');

module.exports = function dbFactory() {
  const sequelize = new Sequelize(
    process.env.DB_NAME || 'salesduo',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
        host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: false, 
      define: {
        timestamps: true, 
        freezeTableName: true, 
      },
    }
  );

  
  const AsinModel = AsinModelDef(sequelize);
  const OptimizationModel = OptimizationModelDef(sequelize);

  AsinModel.hasMany(OptimizationModel, {
    foreignKey: 'asin_id',
    as: 'optimizations',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  OptimizationModel.belongsTo(AsinModel, {
    foreignKey: 'asin_id',
    as: 'asin',
  });

  const connectDB = async () => {
    try {
      await sequelize.authenticate();
      console.log('✅ Database connected successfully.');
    } catch (error) {
      console.error('❌ Database connection failed:', error); 
      process.exit(1);
    }
  };
  

  const syncDB = async (force = false) => {
    try {
      await sequelize.sync({ alter: !force, force });
      console.log('✅ Database models synchronized.');
    } catch (error) {
      console.error('❌ Database sync failed:', error.message);
    }
  };

  return { sequelize, AsinModel, OptimizationModel, connectDB, syncDB };
};
