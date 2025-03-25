const mongoose = require('mongoose');
const { Schema } = mongoose;

const messComplaintSchema = new Schema({
  regNo: { type: String, required: true }, // New field for user's registration number
  name: { type: String, required: true },
  year: { type: String, required: true },
  branch: { type: String, required: true },
  subject: { type: String, required: true },
  mobileNo: { type: String, required: true },
  remark: { type: String, default: "Pending" },
  date: {
    type: String, // Store date as a string (YYYY-MM-DD)
    required: true,
    set: (val) => {
      return new Date(val).toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
    }
  }
});

const MessComplaint = mongoose.model('MessComplaint', messComplaintSchema, 'messComplaints'); // Use the 'messComplaints' collection
module.exports = MessComplaint;
