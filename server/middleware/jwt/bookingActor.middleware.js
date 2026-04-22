import jwt from "jsonwebtoken";

const verifyBookingActorToken = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: "Invalid authorization" });

    const token = header.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) return res.status(403).json({ message: "Invalid token, authorization denied" });

    if (decoded.role === "admin" || decoded.role === "reception") req.admin = decoded;
    else if (decoded.role === "owner") req.owner = decoded;
    else req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default verifyBookingActorToken;
