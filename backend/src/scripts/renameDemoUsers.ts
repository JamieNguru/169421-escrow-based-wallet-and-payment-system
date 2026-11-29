import "dotenv/config";

import { getDb } from "../config/firebase";

const COLLECTIONS = { client: "clients", worker: "workers" } as const;

const RENAMES = [
  { oldEmail: "worker.high@demo.test", name: "Amina Njeri", email: "amina.njeri@example.com" },
  { oldEmail: "worker.medium@demo.test", name: "Brian Otieno", email: "brian.otieno@example.com" },
  { oldEmail: "worker.low@demo.test", name: "Kevin Mutua", email: "kevin.mutua@example.com" },
  { oldEmail: "worker.new@demo.test", name: "Faith Wanjiru", email: "faith.wanjiru@example.com" },
  { oldEmail: "worker.watch@demo.test", name: "Peter Kamau", email: "peter.kamau@example.com" },
  { oldEmail: "client.high@demo.test", name: "Grace Achieng", email: "grace.achieng@example.com" },
  { oldEmail: "client.medium@demo.test", name: "Daniel Kiprop", email: "daniel.kiprop@example.com" },
  { oldEmail: "client.low@demo.test", name: "Mercy Naliaka", email: "mercy.naliaka@example.com" },
  { oldEmail: "client.new@demo.test", name: "Samuel Odhiambo", email: "samuel.odhiambo@example.com" },
  { oldEmail: "client.watch@demo.test", name: "Lucy Wambui", email: "lucy.wambui@example.com" },
];

async function rename(oldEmail: string, name: string, email: string) {
  const db = getDb();
  const oldRef = db.collection("emails").doc(oldEmail);
  const newRef = db.collection("emails").doc(email);

  await db.runTransaction(async (tx) => {
    const oldDoc = await tx.get(oldRef);
    if (!oldDoc.exists) throw new Error(`no account with email ${oldEmail}`);
    if ((await tx.get(newRef)).exists) throw new Error(`${email} is already taken`);

    const { role, userId } = oldDoc.data() as { role: "client" | "worker"; userId: string };
    const userRef = db.collection(COLLECTIONS[role]).doc(userId);
    const kycRef = db.collection("kyc").doc(userId);
    const kycDoc = role === "worker" ? await tx.get(kycRef) : undefined;

    tx.update(userRef, { name, email });
    tx.set(newRef, { role, userId });
    tx.delete(oldRef);
    if (kycDoc?.exists) tx.update(kycRef, { fullName: name });
  });
  console.log(`Renamed ${oldEmail} to ${name} <${email}>`);
}

async function main() {
  for (const r of RENAMES) {
    try {
      await rename(r.oldEmail, r.name, r.email);
    } catch (err: any) {
      console.error(`Skipped ${r.oldEmail}: ${err.message}`);
    }
  }
}

main();
