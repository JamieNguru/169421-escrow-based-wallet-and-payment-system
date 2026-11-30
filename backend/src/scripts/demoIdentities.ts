// Single source of truth for the demo accounts' names and emails.
// Keys are "<role>.<tier>"; the old login was "<role>.<tier>@demo.test".
export const IDENTITIES: Record<string, { name: string; email: string }> = {
  "worker.high": { name: "Amina Njeri", email: "amina.njeri@example.com" },
  "worker.medium": { name: "Brian Otieno", email: "brian.otieno@example.com" },
  "worker.low": { name: "Kevin Mutua", email: "kevin.mutua@example.com" },
  "worker.new": { name: "Faith Wanjiru", email: "faith.wanjiru@example.com" },
  "worker.watch": { name: "Peter Kamau", email: "peter.kamau@example.com" },
  "client.high": { name: "Grace Achieng", email: "grace.achieng@example.com" },
  "client.medium": { name: "Daniel Kiprop", email: "daniel.kiprop@example.com" },
  "client.low": { name: "Mercy Naliaka", email: "mercy.naliaka@example.com" },
  "client.new": { name: "Samuel Odhiambo", email: "samuel.odhiambo@example.com" },
  "client.watch": { name: "Lucy Wambui", email: "lucy.wambui@example.com" },
};
