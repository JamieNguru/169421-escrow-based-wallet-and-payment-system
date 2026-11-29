import "dotenv/config";

import { getDb } from "../config/firebase";
import { IDENTITIES } from "./demoIdentities";

const COLLECTIONS = { client: "clients", worker: "workers" } as const;

async function rename(oldEmail: string, name: string, email: string) {
  const db = getDb();
  const oldRef = db.collection("emails").doc(oldEmail);
  const newRef = db.collection("emails").doc(email);

  await db.runTransaction(async (tx) => {
    const oldDoc = await tx.get(oldRef);
    if (!oldDoc.exists) throw new Error("no account with the old email (already renamed?)");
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
}

async function main() {
  for (const [key, { name, email }] of Object.entries(IDENTITIES)) {
    const oldEmail = `${key}@demo.test`;
    try {
      await rename(oldEmail, name, email);
      console.log(`Renamed ${oldEmail} to ${name} <${email}>`);
    } catch (err: any) {
      console.error(`Skipped ${oldEmail}: ${err.message}`);
    }
  }
}

main();
