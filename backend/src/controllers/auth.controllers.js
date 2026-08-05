import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";



export const signup = async (req, res) => {

    const { fullName, email, password } = req.body;

    try {

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "Please provide all the fields" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be atleast 6 character" });
        }
        // hashing password

        const user = await User.findOne({ email })
        if (user) return res.status(400).json({ message: "Email already exists" });

        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            email: email,
            fullName: fullName,
            password: hashPassword
        })

        if (newUser) {
            // generate token 
            generateToken(newUser._id, res)
            await newUser.save();

            res.status(201).json({
                _id: newUser._id,
                email: newUser.email,
                fullName: newUser.fullName,
                profileImage: newUser.profileImage,
            })


        } else {
            res.status(400).json({ message: "Error creating user" });
        }



    } catch (error) {
        console.log("Error in signup controller", error.message)
        res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid credentials" })
        }

        generateToken(user._id, res);
        res.status(200).json({
            message: "Login successful", user: {
                _id: user._id,
                email: user.email,
                fullName: user.fullName,
                profileImage: user.profileImage,
            }
        });
    } catch (error) {
        console.log("Error in login controller", error.message)
        res.status(500).json({ message: "Internal server error" });
    }
};

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 })
        res.status(200).json({ message: "Logout succesfullu" });
    }
    catch (error) {
        console.log("Error in logout controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};


export const updateProfile = async (req, res) => {
    try {
        const { profileImage } = req.body;
        const userId = req.user._id;

        if (!profileImage) {
            return res.status(400).json({ message: "Profile image is required" });
        }
        const uploadedResponse = await cloudinary.uploader.upload(profileImage, {
            folder: "chat-app-profile-images",
            width: 500,
            height: 500,
            crop: "scale",
        });
        if (!uploadedResponse) {
            return res.status(400).json({ message: "Failed to upload profile image" });
        }
        const updatedUser = await User.findByIdAndUpdate(userId, { profileImage: uploadedResponse.secure_url }, { new: true });
        if (!updatedUser) {
            return res.status(400).json({ message: "Failed to update profile image" });
        }
        res.status(200).json({
            message: "Profile image updated successfully", user: {
                _id: updatedUser._id,
                email: updatedUser.email,
                fullName: updatedUser.fullName,
                profileImage: updatedUser.profileImage,
            }
        });
    } catch (error) {

    }
};

export const checkAuth = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        res.status(200).json({
            message: "User is authenticated", user: {
                _id: user._id,
                email: user.email,
                fullName: user.fullName,
            }
        });

    } catch (error) {
        console.log("Error in checkAuth controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};
