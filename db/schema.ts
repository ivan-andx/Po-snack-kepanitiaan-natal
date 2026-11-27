import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const kenalan = pgTable("kenalan", {
  id: serial().primaryKey(),
  nama: text(),
  gender: text(),
  jomblo: boolean(),
  mauDikenalin: boolean("mau_dikenalin"),
  pesanan: text(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
