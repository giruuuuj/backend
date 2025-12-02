// src/seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import models
const User = require('./models/User');
const Module = require('./models/Module');
const Drill = require('./models/Drill');
const Institution = require('./models/Institution');

// Connect to DB
mongoose.connect(process.env.MONGODB_URI);

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Module.deleteMany({});
    await Drill.deleteMany({});
    await Institution.deleteMany({});

    console.log('Cleared existing data');

    // Create institution
    const institution = await Institution.create({
      name: 'Demo School',
      type: 'school',
      address: {
        street: '123 Education Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        pincode: '400001'
      },
      contact: {
        phone: '+91-2222222222',
        email: 'contact@demoschool.edu',
        website: 'https://demoschool.edu'
      },
      disasterTypes: ['earthquake', 'flood', 'fire'],
      preparednessScore: 65,
      features: {
        virtualDrills: true,
        realTimeAlerts: true,
        parentPortal: true
      }
    });

    console.log('Institution created:', institution.name);

    // Create admin user
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin',
      institution: 'System',
      institutionId: institution._id,
      isVerified: true
    });

    // Create teacher user
    const teacher = await User.create({
      name: 'John Teacher',
      email: 'teacher@example.com',
      password: 'Teacher@123',
      role: 'teacher',
      institution: 'Demo School',
      institutionId: institution._id,
      isVerified: true
    });

    // Create student user
    const student = await User.create({
      name: 'Alice Student',
      email: 'student@example.com',
      password: 'Student@123',
      role: 'student',
      institution: 'Demo School',
      institutionId: institution._id,
      grade: '10th',
      isVerified: true
    });

    console.log('Users created:', admin.email, teacher.email, student.email);

    // Create modules
    const modules = await Module.create([
      {
        title: 'Earthquake Safety Basics',
        description: 'Learn fundamental earthquake safety procedures including Drop, Cover, and Hold On techniques.',
        category: 'earthquake',
        difficulty: 'beginner',
        targetAudience: ['student', 'teacher', 'staff'],
        thumbnail: 'earthquake-module.jpg',
        estimatedDuration: 45,
        lessons: [
          {
            title: 'Introduction to Earthquakes',
            type: 'video',
            content: {
              url: 'https://example.com/videos/earthquake-intro.mp4',
              duration: 10,
              resources: [
                { type: 'pdf', url: 'https://example.com/resources/earthquake-facts.pdf', title: 'Earthquake Facts' }
              ]
            },
            order: 1
          },
          {
            title: 'Safety Protocols',
            type: 'reading',
            content: {
              text: 'Learn about the Drop, Cover, and Hold On technique...',
              duration: 15
            },
            order: 2
          },
          {
            title: 'Practice Quiz',
            type: 'quiz',
            content: {
              duration: 20
            },
            quiz: {
              questions: [
                {
                  question: 'What should you do during an earthquake?',
                  options: [
                    'Run outside immediately',
                    'Drop, cover, and hold on',
                    'Stand in a doorway',
                    'Use the elevator'
                  ],
                  correctAnswer: 1,
                  explanation: 'Drop, cover, and hold on is the safest action during an earthquake.'
                }
              ],
              passingScore: 70
            },
            order: 3
          }
        ],
        completionCriteria: 'all_lessons',
        regionSpecific: ['urban'],
        languages: ['en', 'hi']
      },
      {
        title: 'Fire Emergency Response',
        description: 'Essential knowledge for fire prevention, evacuation procedures, and fire extinguisher usage.',
        category: 'fire',
        difficulty: 'intermediate',
        targetAudience: ['student', 'teacher', 'staff'],
        thumbnail: 'fire-module.jpg',
        estimatedDuration: 60,
        lessons: [
          {
            title: 'Fire Prevention',
            type: 'reading',
            content: {
              text: 'Learn about common fire hazards and prevention methods...',
              duration: 20
            },
            order: 1
          },
          {
            title: 'Evacuation Procedures',
            type: 'video',
            content: {
              url: 'https://example.com/videos/fire-evacuation.mp4',
              duration: 25
            },
            order: 2
          }
        ],
        completionCriteria: 'all_lessons',
        regionSpecific: ['urban'],
        languages: ['en']
      }
    ]);

    console.log('Modules created:', modules.length);

    // Create drills
    const drills = await Drill.create([
      {
        title: 'Earthquake Evacuation Drill',
        description: 'Practice earthquake evacuation procedures in a virtual environment.',
        type: 'earthquake',
        difficulty: 'beginner',
        estimatedDuration: 10,
        steps: [
          {
            stepNumber: 1,
            title: 'Drop Down',
            description: 'Drop down onto your hands and knees',
            instruction: 'Quickly get down on the ground',
            expectedAction: 'User gets into drop position',
            timeLimit: 5,
            points: 20
          },
          {
            stepNumber: 2,
            title: 'Take Cover',
            description: 'Cover your head and neck under a sturdy table',
            instruction: 'Find cover and protect your head',
            expectedAction: 'User takes cover under table',
            timeLimit: 10,
            points: 30
          }
        ],
        instructions: {
          preDrill: ['Clear the area', 'Wear comfortable clothing'],
          duringDrill: ['Follow instructions carefully', 'Stay calm'],
          postDrill: ['Report to assembly point', 'Wait for roll call']
        },
        safetyInstructions: ['This is a simulation', 'In real emergency, evacuate immediately'],
        targetAudience: ['student', 'teacher', 'staff'],
        isVirtual: true,
        institution: institution._id,
        createdBy: admin._id
      },
      {
        title: 'Fire Safety Drill',
        description: 'Practice fire evacuation and fire extinguisher usage.',
        type: 'fire',
        difficulty: 'intermediate',
        estimatedDuration: 15,
        steps: [
          {
            stepNumber: 1,
            title: 'Activate Alarm',
            description: 'Activate the nearest fire alarm',
            instruction: 'Locate and activate fire alarm',
            expectedAction: 'Alarm activated',
            timeLimit: 10,
            points: 15
          }
        ],
        targetAudience: ['student', 'teacher', 'staff'],
        isVirtual: true,
        institution: institution._id,
        createdBy: teacher._id
      }
    ]);

    console.log('Drills created:', drills.length);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedData();
