require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

const seedData = async () => {
  await connectDB();

  // Seed Hubs (at least 3, including 1 inactive hub)
  const hubDefinitions = [
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat South Hub', city: 'Surat', pincode: '395001', isOperational: true },
    { name: 'Rajkot North Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
  ];

  const hubs = [];
  for (const h of hubDefinitions) {
    let existing = await Hub.findOne({ name: h.name });
    if (!existing) {
      existing = await Hub.create(h);
    }
    hubs.push(existing);
  }
  console.log(`Seeded ${hubs.length} hubs (1 inactive: Rajkot North Hub).`);

  // Seed Customer account
  let customer = await Customer.findOne({ email: 'customer@swiftparcel.com' });
  if (!customer) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    customer = await Customer.create({
      name: 'Nancy Tadvi',
      email: 'customer@swiftparcel.com',
      password: hashedPassword,
      phone: '9876543210',
      role: 'customer',
    });
    console.log('Seeded customer: customer@swiftparcel.com / Customer@123');
  } else {
    console.log('Customer already exists: customer@swiftparcel.com');
  }

  // Seed Agent account directly in MongoDB (never via public registration)
  let agent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
  if (!agent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    agent = await Customer.create({
      name: 'Ravi Patel (Agent)',
      email: 'agent@swiftparcel.com',
      password: hashedPassword,
      phone: '9876501234',
      role: 'agent',
    });
    console.log('Seeded agent: agent@swiftparcel.com / Agent@123');
  } else {
    console.log('Agent already exists: agent@swiftparcel.com');
  }

  // Seed sample parcels for customer if none exist
  const existingParcels = await Parcel.countDocuments({ customerId: customer._id });
  if (existingParcels === 0 && hubs.length >= 2) {
    await Parcel.create([
      {
        trackingId: 'SP202612081001',
        customerId: customer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Mumbai',
        weightKg: 2,
        serviceType: 'express',
        charge: 135,
        status: 'booked',
      },
      {
        trackingId: 'SP202612081002',
        customerId: customer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Pune',
        weightKg: 3.5,
        serviceType: 'standard',
        charge: 120,
        status: 'in-transit',
      },
    ]);
    console.log('Seeded 2 sample parcels for customer@swiftparcel.com.');
  }

  await mongoose.disconnect();
  console.log('Seeding complete.');
};

seedData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
