const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();
const jwt=require("jsonwebtoken");
const authMiddleware=require("../middleware/authMiddleware");
router.post("/register", async (req, res) => {
  try {

    const { name, email, password } = req.body;

    const existingUser =
      await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "User Registered Successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid Credentials"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Credentials"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login Successful",
      token
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});
router.get(
    "/profile",
    authMiddleware,
    (req,res)=>{
        res.json({
            message:"Protected Route Accessed",
            user:req.user
        });
    }
);
router.post(
  "/",
  authMiddleware,
  async (req, res) => {

    try {

      const { title, content } = req.body;

      const note = await Note.create({
        title,
        content,
        user: req.user.id
      });

      res.status(201).json(note);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }
}
);
module.exports = router;