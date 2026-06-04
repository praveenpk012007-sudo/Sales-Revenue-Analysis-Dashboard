const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Sale = sequelize.define('Sale', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    order_id: {
      type: DataTypes.STRING,
      allowNull: false
    },
    order_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    customer_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    product_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    region: {
      type: DataTypes.STRING,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.0
      }
    },
    total_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: 0.0
      }
    },
    customer_segment: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'Consumer'
    },
    sales_rep: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'Representative'
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['order_date']
      },
      {
        fields: ['category']
      },
      {
        fields: ['region']
      },
      {
        fields: ['customer_segment']
      },
      {
        fields: ['sales_rep']
      }
    ]
  });

  return Sale;
};
