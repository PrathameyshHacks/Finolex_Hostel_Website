const mongoose = require('mongoose');
const { Schema } = mongoose;

const outingSchema = new Schema({
    regNo: { type: String, required: true }, // User's registration number
    name: { type: String, required: true },
    destination: { type: String, required: true },
    contact: { type: String, required: true },
    time: { type: String, required: true }, // Out Time
    inTime: { type: String, default: null }, // Returning time, initially null
    inDate: { type: String, default: null }, // Return Date
    date: { type: String, required: true }, // Outing Date
    expectedDate: { type: String, required: true }, // Expected In Date (NEW)
    expectedTime: { type: String, required: true }, // Expected In Time (NEW)
    conveyedToParents: { type: String, required: true }, // "Yes" or "No" (NEW)
    remark: { type: String, default: "Pending" }
});

const Outing = mongoose.model('Outing', outingSchema);
module.exports = Outing;
