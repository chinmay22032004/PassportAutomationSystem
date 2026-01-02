// seed.js - cleans the database and creates the single platform admin
import 'dotenv/config';
import mongoose from 'mongoose';
import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { PassportApplication } from '../models/PassportApplication.js';
import { hashPassword } from '../utils/password.js';

async function run() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'passport_automation' });
  console.log('Connected to Mongo');

  await Organization.deleteMany({});
  await User.deleteMany({});
  await PassportApplication.deleteMany({});

  const org = await Organization.create({ name: 'India Passport Office' });
  const admin = await User.create({
    name: 'India',
    email: 'admin@gmail.com',
    passwordHash: await hashPassword('1234567890'),
    role: 'admin',
    organizationId: org._id
  });

  console.log('Database cleared and platform admin created:');
  console.log({ admin: { name: admin.name, email: admin.email, password: '1234567890' }, organization: org.name });

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch(err => { console.error(err); process.exit(1); });
