const Wallet = require('../models/Wallet');
const User = require('../models/User');

// @desc    Get or Create Wallet
// @route   GET /api/wallet
exports.getWallet = async (req, res) => {
  try {
    const userId = req.userId; // ID comes from middleware

    // 1. Check if wallet exists
    let wallet = await Wallet.findOne({ userId });

    // 2. If not, create one automatically (Onboarding logic)
    if (!wallet) {
      // Double check if user actually exists
      const userExists = await User.findById(userId);
      if (!userExists) {
        return res.status(404).json({ message: "User not found" });
      }

      wallet = new Wallet({ userId });
      await wallet.save();
    }

    res.status(200).json(wallet);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Add Money to Wallet (Simulation)
// @route   POST /api/wallet/add
exports.addMoney = async (req, res) => {
  try {
    const userId = req.userId;
    const { amount } = req.body;

    // 1. Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    // 2. Find Wallet
    const wallet = await Wallet.findOne({ userId });
    if (!wallet) return res.status(404).json({ message: "Wallet not found" });

    // 3. Add Money (Atomic operation in a simple way)
    wallet.balance += amount;
    await wallet.save();

    res.status(200).json({ message: "Money added successfully", newBalance: wallet.balance });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};