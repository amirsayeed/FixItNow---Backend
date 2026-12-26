import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";
import { config } from "../../config/index.js";

const sslcommerzInitUrl = config.sslcommerz.isLive
  ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
  : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

const createPayment = async (customerId: string, bookingId: string) => {
  if (!config.sslcommerz.storeId || !config.sslcommerz.storePassword) {
    throw new AppError(500, "Payment gateway is not configured");
  }

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, customerId },
    select: {
      id: true,
      status: true,
      address: true,
      service: {
        select: {
          title: true,
          price: true,
          category: { select: { name: true } },
        },
      },
      customer: { select: { name: true, email: true } },
    },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.status !== "ACCEPTED") {
    throw new AppError(400, "Payment is only possible for an accepted booking");
  }

  const transactionId = randomUUID();
  const amount = Number(booking.service.price).toFixed(2);
  const backend = config.sslcommerz.backendUrl;

  // Save the payment first, so every attempt is recorded
  await prisma.payment.create({
    data: {
      transactionId,
      bookingId: booking.id,
      amount: booking.service.price,
      provider: "SSLCOMMERZ",
      status: "PENDING",
    },
  });

  const form = new URLSearchParams({
    store_id: config.sslcommerz.storeId,
    store_passwd: config.sslcommerz.storePassword,
    total_amount: amount,
    currency: "BDT",
    tran_id: transactionId,
    success_url: `${backend}/api/payments/success`,
    fail_url: `${backend}/api/payments/fail`,
    cancel_url: `${backend}/api/payments/cancel`,
    ipn_url: `${backend}/api/payments/ipn`,
    cus_name: booking.customer.name,
    cus_email: booking.customer.email,
    cus_add1: booking.address,
    cus_city: "N/A",
    cus_postcode: "0000",
    cus_country: "Bangladesh",
    cus_phone: "N/A",
    shipping_method: "NO",
    product_name: booking.service.title,
    product_category: booking.service.category.name,
    product_profile: "general",
  });

  const response = await fetch(sslcommerzInitUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });

  const data = (await response.json()) as {
    status?: string;
    GatewayPageURL?: string;
    failedreason?: string;
  };

  if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
    await prisma.payment.update({
      where: { transactionId },
      data: { status: "FAILED" },
    });

    throw new AppError(502, "Could not start payment with SSLCommerz", {
      gateway: data.failedreason ?? "Unknown gateway error",
    });
  }

  return {
    transactionId,
    amount,
    gatewayUrl: data.GatewayPageURL,
  };
};

const validationUrl = config.sslcommerz.isLive
  ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
  : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

// Ask SSLCommerz directly whether this payment really succeeded
const isPaymentValid = async (valId: string, transactionId: string, expectedAmount: number) => {
  const url = new URL(validationUrl);
  url.search = new URLSearchParams({
    val_id: valId,
    store_id: config.sslcommerz.storeId,
    store_passwd: config.sslcommerz.storePassword,
    format: "json",
  }).toString();

  const response = await fetch(url);
  const data = (await response.json()) as {
    status?: string;
    tran_id?: string;
    amount?: string;
  };

  return (
    (data.status === "VALID" || data.status === "VALIDATED") &&
    data.tran_id === transactionId &&
    Number(data.amount) === expectedAmount
  );
};

const markFailed = async (transactionId: string) => {
  await prisma.payment.updateMany({
    where: { transactionId, status: "PENDING" },
    data: { status: "FAILED" },
  });
};

const handleSuccess = async (transactionId: string, valId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { transactionId },
    select: { bookingId: true, status: true, amount: true },
  });

  if (!payment) {
    throw new AppError(404, "Payment not found");
  }

  // SSLCommerz can send both the redirect and the IPN, so ignore repeats
  if (payment.status === "COMPLETED") {
    return { transactionId, status: "COMPLETED" };
  }

  const verified = await isPaymentValid(valId, transactionId, Number(payment.amount));

  if (!verified) {
    await markFailed(transactionId);
    throw new AppError(400, "Payment could not be verified with SSLCommerz");
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { transactionId },
      data: { status: "COMPLETED", paidAt: new Date() },
    }),
    prisma.booking.updateMany({
      where: { id: payment.bookingId, status: "ACCEPTED" },
      data: { status: "PAID" },
    }),
  ]);

  return { transactionId, status: "COMPLETED" };
};

const handleFailure = async (transactionId: string) => {
  await markFailed(transactionId);
  return { transactionId, status: "FAILED" };
};


const paymentSelect = {
  id: true,
  transactionId: true,
  amount: true,
  provider: true,
  status: true,
  paidAt: true,
  createdAt: true,
  booking: {
    select: {
      id: true,
      status: true,
      service: { select: { id: true, title: true } },
    },
  },
};

const listPayments = async (customerId: string) => {
  return prisma.payment.findMany({
    where: { booking: { customerId } },
    select: paymentSelect,
    orderBy: { createdAt: "desc" },
  });
};

const getPayment = async (customerId: string, paymentId: string) => {
  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, booking: { customerId } },
    select: paymentSelect,
  });

  if (!payment) {
    throw new AppError(404, "Payment not found");
  }

  return payment;
};

export const paymentService = {
  createPayment,
  handleSuccess,
  handleFailure,
  listPayments,
  getPayment,
};