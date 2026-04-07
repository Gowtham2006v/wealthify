import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const checkUser = async () => {
  const user = await currentUser();

  // 1. If no user is logged into Clerk, return null
  if (!user) {
    return null;
  }

  try {
    // 2. Check if the user already exists in our Supabase database
    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    // 3. If they exist, return the user record
    if (loggedInUser) {
      return loggedInUser;
    }

    // 4. If they don't exist, create a new user in our database
    const name = `${user.firstName} ${user.lastName}`;
    
    const newUser = await db.user.create({
      data: {
        clerkUserId: user.id,
        name: name,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0].emailAddress,
      },
    });

    return newUser;
  } catch (error) {
    console.log(error.message);
  }
};