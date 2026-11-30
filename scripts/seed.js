require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Item = require('../models/Item');
(async()=>{
 try {
  await mongoose.connect(process.env.MONGODB_URI);
  const adminEmail=(process.env.ADMIN_EMAIL||'admin@saiuniversity.edu.in').toLowerCase();
  let admin=await User.findOne({email:adminEmail});
  if(!admin) admin=await User.create({name:process.env.ADMIN_NAME||'Portal Administrator',email:adminEmail,password:await bcrypt.hash(process.env.ADMIN_PASSWORD||'Admin@12345',12),role:'admin'});
  let student=await User.findOne({email:'student@saiuniversity.edu.in'});
  if(!student) student=await User.create({name:'Demo Student',email:'student@saiuniversity.edu.in',password:await bcrypt.hash('Student@123',12)});
  const samples=[
   ['Wireless earbuds','Electronics','White wireless earbuds in a small charging case.','Central Library', 'found'],
   ['Blue water bottle','Other','Blue insulated bottle with a small sticker near the cap.','Block B - Ground Floor','lost'],
   ['Student ID card','ID Cards','ID card found near the main entrance.','Main Gate','found'],
   ['Engineering mathematics notebook','Books & Notes','A ruled notebook with handwritten mathematics notes.','Academic Block A','lost'],
   ['Black laptop sleeve','Accessories','Black 14-inch laptop sleeve left beside a classroom desk.','Lab 2, Block C','found'],
   ['Grey hoodie','Clothing','Grey hoodie with a zip; size medium.','Sports Complex','lost'],
   ['Keychain with two keys','Keys','Two silver keys attached to a blue keychain.','Cafeteria','found'],
   ['Navy blue backpack','Bags','Navy backpack with a small front pocket.','Parking Area','lost'],
   ['Scientific calculator','Electronics','Black scientific calculator, model details not known.','Room 204, Block A','found'],
   ['Silver wrist watch','Accessories','Silver coloured wrist watch with a round dial.','Auditorium','lost']
  ];
  if(await Item.countDocuments()===0) await Item.insertMany(samples.map((x,i)=>({title:x[0],category:x[1],description:x[2],location:x[3],type:x[4],date:new Date(Date.now()-i*86400000),createdBy:student._id,status:'open'})));
  console.log('Seed complete. Admin:',adminEmail,'| Demo student: student@saiuniversity.edu.in');
  console.log('Change the default passwords before deployment.');
 }catch(e){console.error(e);process.exitCode=1}finally{await mongoose.disconnect()}
})();
