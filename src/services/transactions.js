import api from "./api";

// ========== DEPOSIT ==========
export async function deposit(accountId, amount) {
  const response = await api.post("/transactions/deposit", {
    accountId: accountId,
    amount: amount,
  });
  return response.data;
}

// ========== TRANSFER (ancien, peut être conservé) ==========
export const transfer = async (fromAccountId, toAccountId, amount) => {
  return api.post("/transactions/transfer", {
    fromAccountId,
    toAccountId,
    amount,
  });
};

// ========== HISTORY ==========
export const getHistory = (accountId) => {
  return api.get(`/transactions/history/${accountId}`);
};

// ========== NOUVEAU : demande OTP pour virement ==========
export const requestTransfer = async (fromAccountId, toAccountId, amount, toAccountNumber) => {
  return api.post("/transactions/transfer/request", {
    fromAccountId,
    toAccountId,
    amount,
    toAccountNumber, // numéro de compte externe (optionnel)
  });
};

// ========== NOUVEAU : confirmation du virement avec OTP ==========
export const confirmTransfer = async (fromAccountId, toAccountId, amount, otp, toAccountNumber) => {
  return api.post("/transactions/transfer/confirm", {
    fromAccountId,
    toAccountId,
    amount,
    otp,
    toAccountNumber,
  });
};