import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthenticated" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userName = decoded.name; // Add name if needed for creator check
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthenticated" });
  }
};

export default auth;
