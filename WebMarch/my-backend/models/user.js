const mongoose = require("mongoose");

// Define User schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    regNo: { type: String, required: true, unique: true },
    year: { type: String, required: true },
    dept: { type: String, required: true },
    email: { type: String, required: true },
    contactNo: { type: String, required: true },
    parName: { type: String, required: true },  //  Added Parent's Name
    parCont: { type: String, required: true },  //  Added Parent's Contact No.
    parEmail: { type: String, required: true }, //  Added Parent's Email
    building: { type: String, required: true }, //  Now required as user selects it
    flat: { type: String, required: true },     //  Added Flat No.
    doj:{
      type: String, // Store date as a string (YYYY-MM-DD)
      required: true,
      set: (val) => {
        return new Date(val).toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
      }
    },        //  Added Date of Joining
    password: { type: String, required: true }
});

// Create User model
const User = mongoose.model("User", userSchema);

module.exports = User;
