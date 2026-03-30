import { mysqlTable, varchar, json, boolean, timestamp } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const profiles = mysqlTable("profiles", {
  userId: varchar("user_id", { length: 36 })
    .primaryKey()
    .references(() => users.id),
  username: varchar("username", { length: 100 }).notNull(),
  skin: varchar("skin", { length: 10 }).notNull().default("009"),
});

export const realms = mysqlTable("realms", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerId: varchar("owner_id", { length: 36 })
    .notNull()
    .references(() => users.id),
  shareId: varchar("share_id", { length: 36 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  mapData: json("map_data").notNull(),
  onlyOwner: boolean("only_owner").notNull().default(false),
  createdAt: timestamp("created_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});
