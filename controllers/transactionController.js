const Wallet = require('../models/Wallet');
const Transaction = require('../models/transaction');
const mongoose = require('mongoose');

/* ===============================
   💸 TRANSFER MONEY
================================ */
const transferMoney = async (req, res) => {
  const senderId = req.userId;
  const { receiverId, amount } = req.body;

  if (!receiverId || !amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid receiver or amount" });
  }

  if (senderId === receiverId) {
    return res.status(400).json({ message: "You cannot send money to yourself" });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const senderWallet = await Wallet.findOne({ userId: senderId }).session(session);
    if (!senderWallet || senderWallet.balance < amount) {
      throw new Error("Insufficient funds");
    }

    const receiverWallet = await Wallet.findOne({ userId: receiverId }).session(session);
    if (!receiverWallet) throw new Error("Receiver wallet not found");

    senderWallet.balance -= amount;
    receiverWallet.balance += amount;

    await senderWallet.save({ session });
    await receiverWallet.save({ session });

    const transaction = new Transaction({
      senderId,
      receiverId,
      amount,
      status: 'SUCCESS'
    });

    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: "Transfer successful" });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
};

/* ===============================
   📜 TRANSACTION HISTORY
================================ */
const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.userId;

    const transactions = await Transaction.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    }).sort({ createdAt: -1 });

    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

/* ===============================
   📩 REQUEST MONEY
================================ */
const requestMoney = async (req, res) => {
  const senderId = req.userId;
  const { receiverId, amount } = req.body;

  if (!receiverId || !amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid request" });
  }

  const transaction = new Transaction({
    senderId,
    receiverId,
    amount,
    status: 'REQUEST_PENDING'
  });

  await transaction.save();
  res.status(201).json({ message: "Request sent" });
};

/* ===============================
   ✅ ACCEPT REQUEST
================================ */
const acceptRequest = async (req, res) => {
  const payerId = req.userId;
  const { transactionId } = req.params;

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const transaction = await Transaction.findById(transactionId).session(session);
    if (!transaction || transaction.status !== 'REQUEST_PENDING') {
      throw new Error("Invalid request");
    }

    if (transaction.receiverId.toString() !== payerId) {
      throw new Error("Unauthorized");
    }

    const payerWallet = await Wallet.findOne({ userId: payerId }).session(session);
    const requesterWallet = await Wallet.findOne({ userId: transaction.senderId }).session(session);

    if (payerWallet.balance < transaction.amount) {
      throw new Error("Insufficient funds");
    }

    payerWallet.balance -= transaction.amount;
    requesterWallet.balance += transaction.amount;

    await payerWallet.save({ session });
    await requesterWallet.save({ session });

    transaction.status = 'SUCCESS';
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ message: "Request accepted" });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
};

/* ===============================
   ❌ REJECT REQUEST
================================ */
const rejectRequest = async (req, res) => {
  const payerId = req.userId;
  const { transactionId } = req.params;

  const transaction = await Transaction.findById(transactionId);
  if (!transaction || transaction.receiverId.toString() !== payerId) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  transaction.status = 'REJECTED';
  await transaction.save();

  res.status(200).json({ message: "Request rejected" });
};

/* ✅ THIS FIXES EVERYTHING */
module.exports = {
  transferMoney,
  getTransactionHistory,
  requestMoney,
  acceptRequest,
  rejectRequest
};
