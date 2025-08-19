import jwt from 'jsonwebtoken'; 

const userAuth = async (req, res, next) => {
  const token = req.headers.token; // 👈 Expecting token in headers.token

  console.log("Token received in headers:", token); // 🧪 DEBUG

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not Authorized. Login Again' });
  }

  try {
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (tokenDecode.id) {
      if (!req.body) req.body = {};
      req.body.userId = tokenDecode.id; // Pass to controller
      next();
    } else {
      return res.status(401).json({ success: false, message: 'Invalid Token' });
    }
  } catch (error) {
    return res.status(401).json({ success: false, message: error.message });
  }
};

export default userAuth;
