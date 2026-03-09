import mongoose, { mongo } from "mongoose";

export const connectDB = async () => {
  await mongoose.connect('mongodb+srv://deepakchauhan1075_db_user:moviebook9026@cluster0.dhjk41p.mongodb.net/MovieBook').then(()=>{
    console.log('DB Connected');
    
  })
}