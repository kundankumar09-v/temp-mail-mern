const User = require("../models/User");
const bcrypt = require("bcryptjs");

exports.signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = new User({ username, email, password: hashed });
        await user.save();

        res.status(200).json({ message: "Signup successful", userId: user._id });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Signup failed" });
    }
};

exports.login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        const user = await User.findOne({
            $or: [{ email: identifier }, { username: identifier }]
        });

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        res.status(200).json({ userId: user._id });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Login failed" });
    }
};