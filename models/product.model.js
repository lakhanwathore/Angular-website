import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  name: String,
  rating: Number,
  comment: String,
});

const specificationSchema = new mongoose.Schema({}, { strict: false });

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: false, unique: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: String,
    subcategory: String,
    image: String,
    description: String,
    rating: Number,
    highlights: [String],
    specifications: specificationSchema,
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
