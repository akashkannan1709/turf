import jwt from "jsonwebtoken";

const verifyOwnerToken = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header)
      return res.status(401).json({ message: "Invalid authorization" });
    const token = header.split(" ")[1];
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No token , authorization denied" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Invalid token , authorization denied",
        });
    }
    
    // Set req.owner for owner role, req.admin for admin role
    if (decoded.role === "admin" || decoded.role === "reception") {
      req.admin = decoded;
    } else {
      req.owner = decoded;
    }
    
    // Allow both owner and admin roles
    if(decoded.role !== "owner" && decoded.role !== "admin" && decoded.role !== "reception"){
        return res.status(403).json({ success: false, message: "Unauthorized - Owner or Admin access required" });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

export default verifyOwnerToken;
