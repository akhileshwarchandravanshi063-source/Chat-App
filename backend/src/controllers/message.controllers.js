import User from "../models/user.model.js";

export const getSidebar = async (req, res) => {
    try {
        const loggeduserId = req.user._id;
        const filteredUser = await User.find({ _id: { $ne: loggeduserId } }).select("-password");

        res.status(200).json(filteredUser);
    } catch (error) {
        console.log("Error in getSidebar controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getMessage = async (req, res) => {
    try {

        const { id: usertochatId } = req.params;
        const senderId = req.user._id;

        const message = await User.find({
            $or: [
                { senderId: senderId, receiverId: usertochatId },
                { senderId: usertochatId, receiverId: senderId }
            ]
        })

        res.status(200).json(message);


    } catch (error) {
        console.log("Error in getMessage controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const sendMessage = async (req, res) => {
    try {

        const { text, image } = req.body;
        const senderId = req.user._id;
        const receiverId = req.params.id;

        let imageUrl;
        if (image) {
            const uploadedResponse = await cloudinary.upload(image);
            imageUrl = uploadedResponse.secure_url;
        }

        const newMessage = new Message({
            senderId: senderId,
            receiverId: receiverId,
            text: text,
            image: imageUrl
        });
        await newMessage.save();

        // todo: realtime update functionality => sockect.io
        res.status(200).json(newMessage);

    } catch (error) {
        console.log("Error in sendMessage controller", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};







