const authMiddleware = (req, res, next) => {
  // We expect the client (Postman) to send a header called 'x-user-id'
  const userId = req.header('x-user-id');

  if (!userId) {
    return res.status(401).json({ message: "Access Denied. No ID provided." });
  }

  // Attach the userId to the request object so controllers can use it
  req.userId = userId;
  
  // Call next() to move to the actual controller function
  next();
};

module.exports = authMiddleware;