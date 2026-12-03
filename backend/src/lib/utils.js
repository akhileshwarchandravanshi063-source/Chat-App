import jwt from "jsonwebtoken";

export const cookieOptions = {
  httpOnly: true, // prevent XSS attacks cross-site scripting attacks
  sameSite: "strict", // CSRF attacks cross-site request forgery attacks
  secure: process.env.NODE_ENV !== "development",
};

export const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
  });

  res.cookie("jwt", token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // MS
  });

  return token;
};
