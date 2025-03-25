const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const otpGenerator = require('otp-generator'); // For OTP generation

const User = require('./models/user');
const Outing = require('./models/outing');
const Complaint = require('./models/complaint');
const MessComplaint = require('./models/messComplaint');
const admin = require('./models/admin');
const Admin = require('./models/admin');


const app = express();
const port = 3000;

// Database URI
const dbUri = "mongodb+srv://t220144:3sGgBipqtoFF42f4@cluster0.ze2f5.mongodb.net/User?retryWrites=true&w=majority";

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: 't220144@famt.ac.in',
    pass: 'swyo smuz odjr auhx',
  },
});

// JWT secret key
const jwtSecret = 'SuperSecretKey123!@#';


// All mails
// List of admin emails
const adminEmails = ["prathamesharlekar@gmail.com"]; // Add more admin emails if needed

// Password validation function
function validatePassword(password) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return regex.test(password);
}

// MongoDB Connection
async function connectDB() {
  try {
    await mongoose.connect(dbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

// Temporary storage for OTPs
const otpStorage = {}; // { contact/email: { otp, expiresAt } }

// Start database connection
connectDB().then(() => {
  app.use(cors());
  app.use(express.json());

  // ----------------------------------------
  // **User Registration Route**
  // ----------------------------------------
  app.post('/users', async (req, res) => {
    try {
        const { name, regNo, year, dept, email, contactNo, parName, parCont, parEmail, building, flat, doj, password } = req.body;

        // Check if registration number is unique
        const existingUser = await User.findOne({ regNo });
        if (existingUser) {
            return res.status(400).json({ error: 'Registration number already exists' });
        }

        // Validate password
        if (!validatePassword(password)) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user object with updated fields
        const newUser = new User({
            name, regNo, year, dept, email, contactNo, parName, parCont, parEmail, building, flat, doj, // Date of Joining (stored as Date type in MongoDB)
            password: hashedPassword
        });

        // Send a welcome email
        const mailOptions = {
            from: 't220144@famt.ac.in',
            to: email,
            subject: 'Welcome to FAMT Hostel!',
            text: `Hello ${name},\n\nThank you for signing up! Your registration number is ${regNo}.\nYour building is ${building}, Flat No: ${flat}.\n\nBest regards,\nFAMT Hostel`
        };

        transporter.sendMail(mailOptions, async (err, info) => {
            if (err) {
                console.error('Error sending email:', err);
                return res.status(500).json({ error: 'Failed to send the welcome email.' });
            }

            const savedUser = await newUser.save();
            console.log('Email sent:', info.response);
            res.status(201).json({ message: 'User registered successfully', user: savedUser });
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
  });


  // ----------------------------------------
  // **User Login Route**
  // ----------------------------------------
  app.post('/login', async (req, res) => {
    try {
      const { regNo, password } = req.body;
      const user = await User.findOne({ regNo });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      // Generate a JWT token
      const token = jwt.sign(
        { userId: user._id, regNo: user.regNo },
        jwtSecret,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: 'Login successful',
        token,
        user: { name: user.name, regNo: user.regNo, email: user.email, contactNo: user.contactNo, building: user.building },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // ----------------------------------------
  // **Forget Password Functionality**
  // ----------------------------------------


// 1.Route to send OTP
app.post('/send-otp', async (req, res) => {
    const { contact } = req.body;
  
    try {
        // Check if the user exists
        const user = await User.findOne({ $or: [{ email: contact }, { contactNo: contact }] });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Generate OTP (6-digit number)
        const otp = String(Math.floor(100000 + Math.random() * 900000));  // Ensures OTP is stored as a string

        // Store OTP with expiration (5 minutes)
        otpStorage[contact] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
  
        if (contact.includes('@')) {
            // Send OTP via email
            const mailOptions = {
                from: 'your_email@example.com',
                to: contact,
                subject: 'Password Reset OTP',
                text: `Your OTP for password reset is: ${otp}. It is valid for 5 minutes.`,
            };
  
            transporter.sendMail(mailOptions, (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to send OTP via email' });
                }
                res.json({ message: 'OTP sent to your email.' });
            });
        } else {
            // Send OTP via SMS (integrate Twilio or similar services here)
            console.log(`OTP sent to mobile: ${otp}`);
            res.json({ message: 'OTP sent to your mobile number.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to send OTP.' });
    }
});

// 2.Route to verify OTP
app.post('/verify-otp', (req, res) => {
  const { contact, otp } = req.body;

  console.log("Received contact:", contact); // Log received contact
  console.log("Received OTP:", otp); // Log received OTP

  try {
      const storedOtp = otpStorage[contact];

      // Log the OTP storage for this contact
      console.log("Stored OTP for contact:", storedOtp);

      if (!storedOtp || storedOtp.otp !== String(otp)) {
          return res.status(400).json({ error: 'Invalid OTP' });
      }

      if (storedOtp.expiresAt < Date.now()) {
          return res.status(400).json({ error: 'OTP has expired' });
      }

      res.json({ message: 'OTP verified. You may now reset your password.' });
  } catch (err) {
      console.error("Error in verifying OTP:", err); // Log any errors
      res.status(500).json({ error: 'Failed to verify OTP.' });
  }
});


// 3.Route to reset password

app.post('/reset-password', async (req, res) => {
    const { contact, newPassword } = req.body;

    if (!newPassword) {
        return res.status(400).json({ error: 'New password is required' });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      });
    }

    try {
        // Find the user by contact (email or phone number)
        const user = await User.findOne({ $or: [{ email: contact }, { contactNo: contact }] });
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Hash the new password before saving
        const hashedPassword = await bcrypt.hash(newPassword, 10);  // 10 is the salt rounds

        // Update the user's password with the hashed version
        user.password = hashedPassword;

        // Save the updated user
        await user.save();

        res.json({ message: 'Password reset successfully!' });
    } catch (error) {
        console.error('Error during password reset:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
});


// Route to change password from MyAcc


app.post('/change-password', async (req, res) => {
  const { regNo, currentPassword, newPassword } = req.body;

  if (!regNo || !currentPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required." });
  }

  try {
      // Find the user by registration number
      const user = await User.findOne({ regNo });

      if (!user) {
          return res.status(404).json({ error: "User not found." });
      }

      // Compare the current password with the stored password (hashed)
      const isMatch = await bcrypt.compare(currentPassword, user.password);

      if (!isMatch) {
          return res.status(400).json({ error: "Current password is incorrect." });
      }

      // Verify password specifications
      if (!validatePassword(newPassword)) {
        return res.status(400).json({
          error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
        });
      }

      // Hash the new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update the user's password in the database
      user.password = hashedNewPassword;
      await user.save();

      res.json({ message: "Password changed successfully!" });
  } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ error: "Failed to change password." });
  }
});


// Change email route from MyAcc
app.post('/change-email', async (req, res) => {
  const { regNo, currentEmail, newEmail } = req.body;

  try {
      // Find the user by registration number
      const user = await User.findOne({ regNo });

      if (!user) {
          return res.status(404).json({ error: 'User not found' });
      }

      // Verify if current email matches
      if (user.email !== currentEmail) {
          return res.status(400).json({ error: 'Current email does not match' });
      }

      // Update email in the database
      user.email = newEmail;
      await user.save();

      // Send confirmation email to new email
      const mailOptions = {
          from: 't220144@famt.ac.in', // Your email
          to: newEmail, // Send email to new email
          subject: 'Email Changed Successfully',
          text: `Hello ${user.name},\n\nYour email has been successfully changed to ${newEmail}. If you did not request this change, please contact support immediately.\n\nBest regards,\nFAMT Hostel`,
      };

      transporter.sendMail(mailOptions, (err) => {
          if (err) {
              console.error('Error sending confirmation email:', err);
              return res.status(500).json({ error: 'Failed to send confirmation email' });
          }
          res.json({ message: 'Email changed successfully! Confirmation sent to new email.' });
      });

  } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'An error occurred while changing email' });
  }
});


  // ----------------------------------------
  // **Other Functionalities**
  // ----------------------------------------

/*  const authenticateUser = (req, res, next) => {
    console.log("Headers:", req.headers);  // Log headers to check if Authorization is sent

    const token = req.headers.authorization?.split(' ')[1]; 
    console.log("Extracted Token:", token); // Log extracted token

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, jwtSecret);
        console.log("Decoded Token Data:", decoded); // Check if token is correctly decoded
        req.user = decoded;
        next();
    } catch (err) {
        console.error("Token Verification Error:", err.message); // Log error details
        res.status(400).json({ error: 'Invalid token.' });
    }
};

*/
//
//

const authenticateUser = (req, res, next) => {
  try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ error: 'Unauthorized: No token provided' });
      }

      const token = authHeader.split(' ')[1]; 
      const decoded = jwt.verify(token, jwtSecret);

      req.user = decoded; // Attach decoded user data to the request
      next();
  } catch (err) {
      console.error(`[Auth Error] ${err.message}`);
      res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
  }
};


//
//


// Protected Route: My Account
app.get('/myaccount', authenticateUser, async (req, res) => {
  try {
      const user = await User.findById(req.user.userId); // Fetch user by decoded userId from the token

      if (!user) {
          return res.status(404).json({ error: 'User not found' });
      }

      // Return all necessary fields
      res.status(200).json({
          name: user.name,
          regNo: user.regNo,
          year:user.year,
          dept:user.dept,
          email: user.email,
          contactNo: user.contactNo, // Added
          parName: user.parName, // Added
          parCont: user.parCont, // Added
          parEmail: user.parEmail, // Added
          building: user.building,
          flat: user.flat, // Added
          doj: user.doj, // Added
      });
  } catch (err) {
      console.error("Error fetching user data:", err);
      res.status(500).json({ error: err.message });
  }
});


  // Update Building Field Route
app.put('/myaccount', authenticateUser, async (req, res) => {
    try {
        const userId = req.user.userId; // Get user ID from the token
        const { name, year, dept, contactNo, parName, parCont, parEmail, building, flat } = req.body;

        // Find user and update fields
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name, year, dept, contactNo, parName, parCont, parEmail, building, flat },
            { new: true, runValidators: true } // Return updated document
        );

        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({ message: 'User details updated successfully', user: updatedUser });
    } catch (err) {
        console.error("Error updating user data:", err);
        res.status(500).json({ error: err.message });
    }
});

//
//


//
//

  
// Outing Submission Route
app.post('/outings', authenticateUser, async (req, res) => {
    console.log('Decoded User:', req.user); // Debug log

    try {
        const { 
            name, 
            destination, 
            contact, 
            time, 
            date, 
            expectedDate, 
            expectedTime, 
            conveyedToParents 
        } = req.body;

        const regNo = req.user.regNo; // Extract regNo from the decoded token

        // Fetch user details from the database
        const user = await User.findOne({ regNo });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Creating a new outing entry with the updated fields
        const newOuting = new Outing({ 
            regNo, 
            name, 
            destination, 
            contact, 
            time, 
            date, 
            expectedDate, 
            expectedTime, 
            conveyedToParents 
        });

        const savedOuting = await newOuting.save();

        // Send outing request email
        await sendOutingEmail(user, savedOuting);

        res.status(201).json({ message: 'Outing registered successfully', outing: savedOuting });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


//
// Send Emails on admin account
async function sendOutingEmail(user, outingData) {
    const parentEmail = user.parEmail; // Get parent email from the database

    const emailBody = `
        <h2>Outing Request Submitted</h2>
        <p><strong>Regs No :</strong> ${user.regNo}</p>
        <p><strong>Student Name :</strong> ${outingData.name}</p>
        <p><strong>Year & Dept :</strong> ${user.year} ${user.dept}</p>
        <p><strong>Building & Flat No :</strong> ${user.building} ${user.flat}</p>
        <p><strong>Destination :</strong> ${outingData.destination}</p>
        <p><strong>Outing Date :</strong> ${outingData.date}</p>
        <p><strong>Outing Time :</strong> ${outingData.time}</p>
        <p><strong>Expected Return :</strong> ${outingData.expectedDate} at ${outingData.expectedTime}</p>
        <p><strong>Conveyed Parents :</strong> ${outingData.conveyedToParents}</p>
        <p><strong>Contact :</strong> ${outingData.contact}</p>
        <p><strong>Parents Contact :</strong> ${user.parCont}</p>
    `;

    // Email options
    const mailOptions = {
        from: "t220144@famt.ac.in",
        to: [...adminEmails, parentEmail], // Reused global adminEmails
        subject: "New Outing Request Submitted",
        html: emailBody,
    };

    try {
        await transporter.sendMail(mailOptions); // Reused global transporter
        console.log("Outing email sent successfully!");
    } catch (error) {
        console.error("Error sending outing email:", error);
    }
}




//
// Complaint Submission Route

// List of admin emails
app.post('/complaints', authenticateUser, async (req, res) => {
    try {
        const { name, building, flat, contact, subject, date } = req.body;
        const regNo = req.user.regNo; // Extract regNo from the decoded token

        // Save complaint to the database
        const newComplaint = new Complaint({
            name,
            building,
            flat,
            contact,
            subject,
            date,
            regNo,
        });

        const savedComplaint = await newComplaint.save();

        // Prepare email content
        const emailBody = `
            <h2>New Hostel Complaint Submitted</h2>
            <p><strong>Regs No :</strong> ${regNo}</p>
            <p><strong>Student Name :</strong> ${name}</p>
            <p><strong>Building & Flat No :</strong> ${building} ${flat}</p>
            <p><strong>Contact :</strong> ${contact}</p>
            <p><strong>Subject :</strong> ${subject}</p>
            <p><strong>Date :</strong> ${date}</p>
        `;

        // Email options
        const mailOptions = {
            from: "t220144@famt.ac.in",
            to: adminEmails.join(","), // Send to all admins
            subject: "New Hostel Complaint Submitted",
            html: emailBody,
        };

        // Send email to admins
        await transporter.sendMail(mailOptions);

        res.status(201).json({ message: 'Complaint registered successfully, email sent to admins', complaint: savedComplaint });
    } catch (err) {
        console.error("Error:", err);
        res.status(400).json({ error: err.message });
    }
});


app.post('/messComplaints', async (req, res) => {
    try {
        const { name, year, branch, subject, mobileNo, date, regNo } = req.body;

        // Validate required fields
        if (!name || !year || !branch || !subject || !mobileNo || !date || !regNo) {
            return res.status(400).json({ error: 'All fields, including registration number, are required.' });
        }

        // Create a new mess complaint
        const newMessComplaint = new MessComplaint({
            name,
            year,
            branch,
            subject,
            mobileNo,
            date,
            regNo // Store the registration number in the database
        });

        const savedMessComplaint = await newMessComplaint.save();

        // Mess contractor email
        const messContractorEmail = "t220256@famt.ac.in"; // Replace with actual email

        // Prepare email content
        const emailBody = `
            <h2>New Mess Complaint Submitted</h2>
            <p><strong>Regs No :</strong> ${regNo}</p>
            <p><strong>Student Name :</strong> ${name}</p>
            <p><strong>Year & Branch :</strong> ${year} ${branch}</p>
            <p><strong>Contact :</strong> ${mobileNo}</p>
            <p><strong>Complaint Subject :</strong> ${subject}</p>
            <p><strong>Date :</strong> ${date}</p>
        `;

        // Email options
        const mailOptions = {
            from: "t220144@famt.ac.in",
            to: [...adminEmails, messContractorEmail].join(","), // Send to all admins & mess contractor
            subject: "New Mess Complaint Submitted",
            html: emailBody,
        };

        // Send email
        await transporter.sendMail(mailOptions);

        res.status(201).json({ message: 'Complaint registered successfully. Email sent to admins & mess contractor.', complaint: savedMessComplaint });
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: err.message });
    }
});





// Displaying users records !
//
// Fetch outings by regNo
app.get("/outings/:regNo", authenticateUser, async (req, res) => {
  try {
      const { regNo } = req.params;
      const outings = await Outing.find({ regNo });

      if (!outings.length) {
          return res.status(404).json({ message: "No outings found" });
      }

      res.json(outings);
  } catch (error) {
      res.status(500).json({ error: "Failed to fetch outings" });
  }
});


//
// Update outing "In Time" & "In Date"
app.put("/outings/:id", authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const { inTime, inDate } = req.body;

        if (!inTime && !inDate) {
            return res.status(400).json({ error: "At least one of In Date or In Time is required." });
        }

        const outing = await Outing.findById(id);
        if (!outing) return res.status(404).json({ error: "Outing not found" });

        

        let updateFields = {};
        if (inTime) updateFields.inTime = inTime;
        if (inDate) updateFields.inDate = inDate;

        const updatedOuting = await Outing.findByIdAndUpdate(id, updateFields, { new: true });

        const user = await User.findOne({ regNo: outing.regNo });

        if (!user) {
            console.error("User not found for regNo:", outing.regNo);
            return res.json({ message: "Outing updated, but email not sent (User not found)" });
        }

        
        // ✅ New condition: Email should be sent if BOTH `inDate` and `inTime` exist after the update
        if (updatedOuting.inDate && updatedOuting.inTime) {
            await sendInTimeUpdateEmail(user, updatedOuting);
        } else {
            console.log('Email server is connecting');
        }

        res.json({ message: "Outing updated successfully", outing: updatedOuting });
    } catch (error) {
        console.error("Error updating outing:", error);
        res.status(500).json({ error: "Failed to update outing" });
    }
});





// Function to send an email when In Date & In Time are updated
async function sendInTimeUpdateEmail(user, outing) {
    

    const parentEmail = user.parEmail;
    const subject = `${user.regNo} Returned to hostel`;

    const emailBody = `
        <h2>Student Returned to Hostel</h2>
        <p><strong>Regs No:</strong> ${user.regNo}</p>
        <p><strong>Student Name:</strong> ${user.name}</p>
        <p><strong>Out Date:</strong> ${outing.date}</p>
        <p><strong>Out Time:</strong> ${outing.time}</p>
        <p><strong>In Date:</strong> ${outing.inDate}</p>
        <p><strong>In Time:</strong> ${outing.inTime}</p>
        <p><strong>Destination:</strong> ${outing.destination}</p>
        <p><strong>Parent Contact:</strong> ${user.parCont}</p>
    `;

    const mailOptions = {
        from: "t220144@famt.ac.in",
        to: [...adminEmails, parentEmail],
        subject: subject,
        html: emailBody,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log("Email Sent Successfully!");
    } catch (error) {
        console.error("Error sending email:", error);
    }
}


//
//
// Fetch complains by regNo
app.get("/complains/:regNo", authenticateUser, async (req, res) => {
  try {
      const { regNo } = req.params;
      const complains = await Complaint.find({ regNo });

      if (!complains.length) {
          return res.status(404).json({ message: "No complains found" });
      }

      res.json(complains);
  } catch (error) {
      res.status(500).json({ error: "Failed to fetch complains" });
  }
});

//
//
// Fetch mess complains by regNo
app.get("/mesCom/:regNo", authenticateUser, async (req, res) => {
  try {
      const { regNo } = req.params;
      const complains = await MessComplaint.find({ regNo });

      if (!complains.length) {
          return res.status(404).json({ message: "No mess complains found" });
      }

      res.json(complains);
  } catch (error) {
      res.status(500).json({ error: "Failed to fetch mess complains" });
  }
});
//
//
//



//
//
//
//
//Admin registeration route !
app.post('/adSign', async (req, res) => {
  try {
    const { name, regNo, email, contact, password } = req.body;

    // Check if registration number is unique
    const existingUser = await admin.findOne({ regNo });
    if (existingUser) {
      return res.status(400).json({ error: 'Registration number already exists' });
    }

    // Validate password
    if (!validatePassword(password)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user object
    const newAdmin = new admin({ name, regNo, email, contact, password: hashedPassword });

    // Send a welcome email
    const mailOptions = {
      from: 't220144@famt.ac.in',
      to: email,
      subject: 'Admin Registration ',
      text: `Hello ${name},\n\nCongratulations for posted as Admin at FAMT hostel ! Your registration number is ${regNo}.\n\nBest regards,\nFAMT Hostel`,
    };

    transporter.sendMail(mailOptions, async (err, info) => {
      if (err) {
        console.error('Error sending email:', err);
        return res.status(500).json({ error: 'Failed to send the welcome email.' });
      }

      const savedAdmin = await newAdmin.save();
      console.log('Email sent:', info.response);
      res.status(201).json({ message: 'User registered successfully', admin: savedAdmin }); // change to user
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Admin Login Route
app.post('/adLog', async (req, res) => {
  try {
        const { regNo, password } = req.body;

        if (!regNo || !password) {
            return res.status(400).json({ error: 'Missing credentials' });
        }

        const adminData = await Admin.findOne({ regNo });

        if (!adminData) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        const isPasswordValid = await bcrypt.compare(password, adminData.password);
        if (!isPasswordValid) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { adminId: adminData._id, regNo: adminData.regNo },
            jwtSecret,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            admin: { 
                name: adminData.name, 
                regNo: adminData.regNo, 
                email: adminData.email, 
                contact: adminData.contact
            },
        });

    } catch (err) {
        console.error("Server Error:", err); // Log error for debugging
        res.status(500).json({ error: err.message });
    }
});

// Protected Route: Admin Account
app.get('/adminAcc', authenticateUser, async (req, res) => {
  try {
      const admin = await Admin.findById(req.user.adminId); // change to user
      console.log("Fetched Admin Data:", admin);

      if (!admin) {
          return res.status(404).json({ error: 'Admin not found' });
      }

      res.status(200).json({
          name: admin.name,
          regNo: admin.regNo,
          email: admin.email,
          contact: admin.contact,
      });
  } catch (err) {
      res.status(500).json({ error: err.message });
  }
});

// Update Name, Contact Field Route
app.put('/adminAcc', authenticateUser, async (req, res) => {
  console.log("✅ Received PUT request at /adminAcc");

  try {
      console.log("🔹 Headers:", req.headers);
      console.log("🔹 Token:", req.header("Authorization"));
      console.log("🔹 User Data from Token:", req.user);
      console.log("🔹 Request Body:", req.body);

      const { contact, name } = req.body;

      if (!req.user?.adminId) {
          console.error("❌ No adminId found in request");
          return res.status(400).json({ error: "Invalid token data" });
      }

      const admin = await Admin.findById(req.user.adminId);
      if (!admin) {
          console.error("❌ Admin not found for ID:", req.user.adminId);
          return res.status(404).json({ error: "Admin not found" });
      }

      if (contact) admin.contact = contact;
      if (name) admin.name = name;

      await admin.save();

      console.log("✅ Contact updated successfully:", admin.contact);
      console.log("✅ Name updated successfully:", admin.name);

      // ✅ Send only one response with all updated data
      res.status(200).json({ 
          message: "Admin profile updated successfully", 
          updatedAdmin: { 
              name: admin.name, 
              contact: admin.contact 
          }
      });

  } catch (err) {
      console.error("❌ Server error:", err);
      res.status(500).json({ error: err.message });
  }
});

// Admin forget Password
// OTP storage for admins
const adminOtpStorage = {};

// 1. Send OTP for Admin Password Reset
app.post('/admin/send-otp', async (req, res) => {
    const { contact } = req.body;

    try {
        // Check if the admin exists
        const admin = await Admin.findOne({ $or: [{ email: contact }, { contact: contact }] });
        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        // Generate OTP (6-digit number)
        const otp = String(Math.floor(100000 + Math.random() * 900000));

        // Store OTP with expiration (5 minutes)
        adminOtpStorage[contact] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

        if (contact.includes('@')) {
            // Send OTP via email
            const mailOptions = {
                from: 't220144@famt.ac.in',
                to: contact,
                subject: 'Admin Password Reset OTP',
                text: `Your OTP for admin password reset is: ${otp}. It is valid for 5 minutes.`,
            };

            transporter.sendMail(mailOptions, (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to send OTP via email' });
                }
                res.json({ message: 'OTP sent to your email.' });
            });
        } else {
            // Send OTP via SMS (integrate Twilio or similar service)
            console.log(`Admin OTP sent to mobile: ${otp}`);
            res.json({ message: 'OTP sent to your mobile number.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to send OTP.' });
    }
});

// 2. Verify OTP for Admin
app.post('/admin/verify-otp', (req, res) => {
    const { contact, otp } = req.body;

    try {
        const storedOtp = adminOtpStorage[contact];

        if (!storedOtp || storedOtp.otp !== String(otp)) {
            return res.status(400).json({ error: 'Invalid OTP' });
        }

        if (storedOtp.expiresAt < Date.now()) {
            return res.status(400).json({ error: 'OTP has expired' });
        }

        res.json({ message: 'OTP verified. You may now reset your password.' });
    } catch (err) {
        console.error('Error in verifying OTP:', err);
        res.status(500).json({ error: 'Failed to verify OTP.' });
    }
});

// 3. Reset Admin Password
app.post('/admin/reset-password', async (req, res) => {
    const { contact, newPassword } = req.body;

    if (!newPassword) {
        return res.status(400).json({ error: 'New password is required' });
    }

    // Validate password
    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      });
    }

    try {
        // Find the admin by email or contact number
        const admin = await Admin.findOne({ $or: [{ email: contact }, { contact: contact }] });
        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update the admin’s password
        admin.password = hashedPassword;
        await admin.save();

        res.json({ message: 'Admin password reset successfully!' });
    } catch (error) {
        console.error('Error during admin password reset:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
});

  
//
// admin change Password route
app.post('/admin/change-password', async (req, res) => {
  const { regNo, currentPassword, newPassword } = req.body;

  if (!regNo || !currentPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required." });
  }

  try {
      // Find the admin by their ID
      const admin = await Admin.findOne({ regNo });

      if (!admin) {
          return res.status(404).json({ error: "Admin not found." });
      }

      // Compare the current password with the stored password (hashed)
      const isMatch = await bcrypt.compare(currentPassword, admin.password);

      if (!isMatch) {
          return res.status(400).json({ error: "Current password is incorrect." });
      }

      // Verify password specifications
      if (!validatePassword(newPassword)) {
          return res.status(400).json({
              error: 'Password must be at least 8 characters long, include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
          });
      }

      // Hash the new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update the admin's password in the database
      admin.password = hashedNewPassword;
      await admin.save();

      res.json({ message: "Admin password changed successfully!" });
  } catch (error) {
      console.error("Error changing admin password:", error);
      res.status(500).json({ error: "Failed to change admin password." });
  }
});


//
// admin change Mail route
app.post('/admin/change-email', async (req, res) => {
  const { regNo, currentEmail, newEmail } = req.body;

  try {
      // Find the admin by ID
      const admin = await Admin.findOne({ regNo });

      if (!admin) {
          return res.status(404).json({ error: 'Admin not found' });
      }

      // Verify if current email matches
      if (admin.email !== currentEmail) {
          return res.status(400).json({ error: 'Current email does not match' });
      }

      // Update email in the database
      admin.email = newEmail;
      await admin.save();

      // Send confirmation email to the new email
      const mailOptions = {
          from: 't220144@famt.ac.in', // Your email
          to: newEmail, // Send email to the new email
          subject: 'Admin Email Changed Successfully',
          text: `Hello ${admin.name},\n\nYour email has been successfully changed to ${newEmail}. If you did not request this change, please contact support immediately.\n\nBest regards,\nFAMT Hostel`,
      };

      transporter.sendMail(mailOptions, (err) => {
          if (err) {
              console.error('Error sending confirmation email:', err);
              return res.status(500).json({ error: 'Failed to send confirmation email' });
          }
          res.json({ message: 'Admin email changed successfully! Confirmation sent to new email.' });
      });

  } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'An error occurred while changing email' });
  }
});

//
//
// displaying users entries at Admin Site
// displaying students data 
// ✅ Get all students
app.get("/get-students", async (req, res) => {
  try {
      const students = await User.find();
      res.json(students);
  } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
  }
});

// ✅ Delete selected students
app.delete("/delete-students", async (req, res) => {
  try {
      const { ids } = req.body;
      await User.deleteMany({ _id: { $in: ids } });
      res.json({ message: "Selected students deleted successfully" });
  } catch (error) {
      res.status(500).json({ error: "Error deleting students" });
  }
});


//
// users hostel complaint entries 
// ✅ Route to fetch all complaints
app.get("/get-complaints", async (req, res) => {
  try {
      const complaints = await Complaint.find();
      res.json(complaints);
  } catch (error) {
      console.error("Error fetching complaints:", error);
      res.status(500).json({ error: "Failed to retrieve complaints." });
  }
});

// ✅ Route to update the remark field (editable only once)
app.put("/update-complaint-remark/:id", async (req, res) => {
  const { id } = req.params;
  const { remark } = req.body;

  if (!remark) {
      return res.status(400).json({ error: "Remark is required." });
  }

  try {
      const complaint = await Complaint.findById(id);
      if (!complaint) {
          return res.status(404).json({ error: "Complaint not found." });
      }

      if (complaint.remark !== "Pending") {
          return res.status(400).json({ error: "Remark can only be updated once." });
      }

      complaint.remark = remark;
      await complaint.save();

      res.json({ message: "Remark updated successfully!", updatedComplaint: complaint });
  } catch (error) {
      console.error("Error updating remark:", error);
      res.status(500).json({ error: "Failed to update remark." });
  }
});

//
// Delete selected general complaints
app.delete("/delete-complaints", async (req, res) => {
  try {
      const { ids } = req.body;
      await Complaint.deleteMany({ _id: { $in: ids } });

      res.json({ message: "Selected complaints deleted successfully" });
  } catch (error) {
      res.status(500).json({ error: "Error deleting complaints" });
  }
});
//
//
//


//
//
// Route to get all mess complaints
app.get("/get-mess-complaints", async (req, res) => {
    try {
        const complaints = await MessComplaint.find();
        res.json(complaints);
    } catch (error) {
        console.error("Error fetching complaints:", error);
        res.status(500).json({ error: "Failed to fetch complaints" });
    }
});

// Route to update the remark field (editable & selectable)
app.put("/update-mess-remark/:id", async (req, res) => {
  try {
      const { id } = req.params;
      const { remark } = req.body;

      if (!remark) {
          return res.status(400).json({ error: "Remark cannot be empty" });
      }

      const updatedMess = await MessComplaint.findByIdAndUpdate(
          id,
          { $set: { remark } },
          { new: true }
      );

      if (!updatedMess) {
          return res.status(404).json({ error: "Mess complaint entry not found" });
      }

      res.json({ message: "Remark updated successfully", updatedMess });
  } catch (error) {
      console.error("Error updating remark:", error);
      res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete selected mess complaints
app.delete("/delete-mess-complaints", async (req, res) => {
  try {
      const { ids } = req.body;
      await MessComplaint.deleteMany({ _id: { $in: ids } });

      res.json({ message: "Selected complaints deleted successfully" });
  } catch (error) {
      res.status(500).json({ error: "Error deleting complaints" });
  }
});
//
//
//


//
//
// Route to get all outing records
app.get("/get-outings", async (req, res) => {
  try {
      const outings = await Outing.find();
      res.json(outings);
  } catch (error) {
      console.error("Error fetching outing records:", error);
      res.status(500).json({ error: "Failed to retrieve outing records." });
  }
});

// Route to update remark (only once)
app.put("/update-outing-remark/:id", async (req, res) => {
    const { id } = req.params;
    const { remark } = req.body;

    try {
        const outing = await Outing.findById(id);

        if (!outing) {
            return res.status(404).json({ error: "Outing record not found." });
        }

        if (outing.remark !== "Pending") {
            return res.status(400).json({ error: "Remark can only be updated once." });
        }

        // Fetch user details (assuming regNo is linked to User model)
        const user = await User.findOne({ regNo: outing.regNo });

        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }

        // Update the remark
        outing.remark = remark;
        await outing.save();

        // Send email notification
        await sendRemarkUpdateEmail(user, outing, remark);

        res.json({ message: "Remark updated successfully!" });
    } catch (error) {
        console.error("Error updating remark:", error);
        res.status(500).json({ error: "Failed to update remark." });
    }
});

//
// send remark update mail
async function sendRemarkUpdateEmail(user, outing, remark) {
    // Transporter configuration (Use your SMTP details)

    // dynamically add remark to subject
    const subject = `Outing Request ${remark}`;

    const emailBody = `
        <h2>Outing Request ${remark}</h2>
        <p><strong>Regs No :</strong> ${user.regNo}</p>
        <p><strong>Student Name :</strong> ${outing.name}</p>
        <p><strong>Destination :</strong> ${outing.destination}</p>
        <p><strong>Out Date :</strong> ${outing.date}</p>
        <p><strong>Out Time :</strong> ${outing.time}</p>
        <p><strong>Expected Return :</strong> ${outing.expectedDate} at ${outing.expectedTime}</p>
        <p><strong>Remark :</strong> ${remark}</p>
    `;

    // Email options
    const mailOptions = {
        from: "t220144@famt.ac.in",
        to: [user.email, user.parEmail], // Sending to both user & parents
        subject: subject,
        html: emailBody,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log("Remark update email sent successfully!");
    } catch (error) {
        console.error("Error sending remark update email:", error);
    }
}




// Delete selected outing records
app.delete("/delete-outings", async (req, res) => {
  try {
      const { ids } = req.body;
      await Outing.deleteMany({ _id: { $in: ids } });

      res.json({ message: "Selected entries deleted successfully" });
  } catch (error) {
      res.status(500).json({ error: "Error deleting records" });
  }
});
//
//
//
//
//

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


});
