import { db } from "./db";

async function test() {
  const users = await db.orm.public.User
    .where({ email: "test@example.com" })
    .first();

  console.log(users);
}

test();

const newUser = await db.orm.public.User.create({
  email: "test@example.com",
  passwordHash: "temporary",
  name: "Test User",
});