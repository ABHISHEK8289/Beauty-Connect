const mongoose = require("mongoose");

const beautyProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    brand: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Skincare",
        "Makeup",
        "Haircare",
        "Fragrance",
        "Personal Care"
      ]
    },

    description: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true
    },

    discountPrice: {
      type: Number
    },

    stock: {
      type: Number,
      default: 0
    },

     image: {
      type: String, // image URL or file path
      required: true
    },

    rating: {
      type: Number,
      default: 0
    },

    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("BeautyProduct", beautyProductSchema);
