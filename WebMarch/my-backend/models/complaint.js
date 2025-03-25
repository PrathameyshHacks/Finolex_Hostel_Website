const mongoose = require('mongoose');
const { Schema } = mongoose;

const complaintSchema = new Schema({
  regNo: { type: String, required: true },
  name: { type: String, required: true },
  building: { type: String, required: true },
  flat: { type: String, required: true },
  contact: { type: String, required: true },
  subject: { type: String, required: true },
  remark: { type: String, default: "Pending" },
  date: {
    type: String, // Store date as a string (YYYY-MM-DD)
    required: true,
    set: (val) => {
      return new Date(val).toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
    }
  }
});

const Complaint = mongoose.model('Complaint', complaintSchema, 'complaints');
module.exports = Complaint;
