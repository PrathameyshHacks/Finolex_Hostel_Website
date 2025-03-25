const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
    regNo: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    contact: { type: String, required: true },
    password: { type: String, required: true }
});

const Admin = mongoose.model('Admin', AdminSchema);

module.exports = Admin;
