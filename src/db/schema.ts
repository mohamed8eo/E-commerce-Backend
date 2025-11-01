import { relations } from 'drizzle-orm';
import { text } from 'drizzle-orm/pg-core';
import {
  integer,
  pgTable,
  varchar,
  uuid,
  serial,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar('password').notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
});

export const products = pgTable('product', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 300 }).notNull(),
  description: varchar('description').notNull(),
  price: integer('price').notNull(),

  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
});

export const cart = pgTable('cart', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cartItem = pgTable('cartItem', {
  id: uuid('id').primaryKey().defaultRandom(),
  cartId: uuid('cartId')
    .notNull()
    .references(() => cart.id, { onDelete: 'cascade' }),
  productId: uuid('productId')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  quantity: integer('quantity').default(1).notNull(),
});

//refresh token schema

export const refreshTokens = pgTable('refresh_tokens', {
  id: serial('id').primaryKey(),
  userId: uuid('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull(),
});

// Relations (optional but clean)
export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.userId],
    references: [users.id],
  }),
}));

// DB Relations

// User → Products (1:N)
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
}));

// Product → User (N:1)
export const productsRelations = relations(products, ({ one }) => ({
  users: one(users, {
    fields: [products.userId],
    references: [users.id],
  }),
}));

// Cart → User (N:1)
export const cartRelations = relations(cart, ({ one }) => ({
  users: one(users, {
    fields: [cart.userId],
    references: [users.id],
  }),
}));

// Cart Item → Cart and Product (N:1 each)
export const cartItemRelations = relations(cartItem, ({ one }) => ({
  cart: one(cart, {
    fields: [cartItem.cartId],
    references: [cart.id],
  }),
  product: one(products, {
    fields: [cartItem.productId],
    references: [products.id],
  }),
}));
