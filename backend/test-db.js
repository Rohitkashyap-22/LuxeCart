const prisma = require("./config/prisma")

async function main() {
     try {
          await prisma.$connect();
          console.log("Database connected successfully!");
     } catch (error) {
          console.log("Database connection failed:", error);
     }
     finally{
          await prisma.$disconnect();
     }
     
}

main()