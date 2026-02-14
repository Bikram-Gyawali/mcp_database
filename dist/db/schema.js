"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLogsRelations = exports.auditLogs = exports.paymentsRelations = exports.payments = exports.orderItemsRelations = exports.orderItems = exports.ordersRelations = exports.orders = exports.inventoryRelations = exports.inventory = exports.productsRelations = exports.products = exports.categoriesRelations = exports.categories = exports.usersRelations = exports.users = exports.roles = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const drizzle_orm_1 = require("drizzle-orm");
// --- Roles ---
exports.roles = (0, pg_core_1.pgTable)('roles', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    name: (0, pg_core_1.text)('name').notNull().unique(), // admin, seller, customer
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow(),
});
// --- Users ---
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    email: (0, pg_core_1.text)('email').notNull().unique(),
    passwordHash: (0, pg_core_1.text)('password_hash').notNull(),
    roleId: (0, pg_core_1.integer)('role_id').references(() => exports.roles.id).notNull(),
    fullName: (0, pg_core_1.text)('full_name').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow(),
}, (table) => ({
    roleIdx: (0, pg_core_1.index)('role_idx').on(table.roleId),
    emailIdx: (0, pg_core_1.index)('email_idx').on(table.email),
}));
exports.usersRelations = (0, drizzle_orm_1.relations)(exports.users, ({ one, many }) => ({
    role: one(exports.roles, {
        fields: [exports.users.roleId],
        references: [exports.roles.id],
    }),
    orders: many(exports.orders),
    auditLogs: many(exports.auditLogs),
}));
// --- Categories ---
exports.categories = (0, pg_core_1.pgTable)('categories', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    name: (0, pg_core_1.text)('name').notNull().unique(),
    description: (0, pg_core_1.text)('description'),
});
exports.categoriesRelations = (0, drizzle_orm_1.relations)(exports.categories, ({ many }) => ({
    products: many(exports.products),
}));
// --- Products ---
exports.products = (0, pg_core_1.pgTable)('products', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.text)('name').notNull(),
    description: (0, pg_core_1.text)('description'),
    price: (0, pg_core_1.decimal)('price', { precision: 10, scale: 2 }).notNull(),
    categoryId: (0, pg_core_1.integer)('category_id').references(() => exports.categories.id),
    sellerId: (0, pg_core_1.uuid)('seller_id').references(() => exports.users.id).notNull(), // User with 'seller' role
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow(),
}, (table) => ({
    categoryIdx: (0, pg_core_1.index)('category_idx').on(table.categoryId),
    sellerIdx: (0, pg_core_1.index)('seller_idx').on(table.sellerId),
}));
exports.productsRelations = (0, drizzle_orm_1.relations)(exports.products, ({ one, many }) => ({
    category: one(exports.categories, {
        fields: [exports.products.categoryId],
        references: [exports.categories.id],
    }),
    seller: one(exports.users, {
        fields: [exports.products.sellerId],
        references: [exports.users.id],
    }),
    inventory: one(exports.inventory),
}));
// --- Inventory ---
exports.inventory = (0, pg_core_1.pgTable)('inventory', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    productId: (0, pg_core_1.uuid)('product_id').references(() => exports.products.id).notNull().unique(),
    quantity: (0, pg_core_1.integer)('quantity').notNull().default(0),
    location: (0, pg_core_1.text)('location'),
    lastUpdated: (0, pg_core_1.timestamp)('last_updated').defaultNow(),
});
exports.inventoryRelations = (0, drizzle_orm_1.relations)(exports.inventory, ({ one }) => ({
    product: one(exports.products, {
        fields: [exports.inventory.productId],
        references: [exports.products.id],
    }),
}));
// --- Orders ---
exports.orders = (0, pg_core_1.pgTable)('orders', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => exports.users.id).notNull(),
    status: (0, pg_core_1.text)('status').notNull().default('pending'), // pending, paid, shipped, delivered, cancelled
    totalAmount: (0, pg_core_1.decimal)('total_amount').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow(),
}, (table) => ({
    userIdx: (0, pg_core_1.index)('user_idx').on(table.userId),
    statusIdx: (0, pg_core_1.index)('status_idx').on(table.status),
}));
exports.ordersRelations = (0, drizzle_orm_1.relations)(exports.orders, ({ one, many }) => ({
    user: one(exports.users, {
        fields: [exports.orders.userId],
        references: [exports.users.id],
    }),
    items: many(exports.orderItems),
    payment: one(exports.payments),
}));
// --- Order Items ---
exports.orderItems = (0, pg_core_1.pgTable)('order_items', {
    id: (0, pg_core_1.serial)('id').primaryKey(),
    orderId: (0, pg_core_1.uuid)('order_id').references(() => exports.orders.id).notNull(),
    productId: (0, pg_core_1.uuid)('product_id').references(() => exports.products.id).notNull(),
    quantity: (0, pg_core_1.integer)('quantity').notNull(),
    unitPrice: (0, pg_core_1.decimal)('unit_price').notNull(),
});
exports.orderItemsRelations = (0, drizzle_orm_1.relations)(exports.orderItems, ({ one }) => ({
    order: one(exports.orders, {
        fields: [exports.orderItems.orderId],
        references: [exports.orders.id],
    }),
    product: one(exports.products, {
        fields: [exports.orderItems.productId],
        references: [exports.products.id],
    }),
}));
// --- Payments ---
exports.payments = (0, pg_core_1.pgTable)('payments', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    orderId: (0, pg_core_1.uuid)('order_id').references(() => exports.orders.id).notNull().unique(),
    amount: (0, pg_core_1.decimal)('amount').notNull(),
    status: (0, pg_core_1.text)('status').notNull(), // pending, success, failed
    provider: (0, pg_core_1.text)('provider'),
    transactionId: (0, pg_core_1.text)('transaction_id'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow(),
});
exports.paymentsRelations = (0, drizzle_orm_1.relations)(exports.payments, ({ one }) => ({
    order: one(exports.orders, {
        fields: [exports.payments.orderId],
        references: [exports.orders.id],
    }),
}));
// --- Audit Logs ---
exports.auditLogs = (0, pg_core_1.pgTable)('audit_logs', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => exports.users.id),
    action: (0, pg_core_1.text)('action').notNull(),
    entity: (0, pg_core_1.text)('entity'),
    entityId: (0, pg_core_1.text)('entity_id'),
    metadata: (0, pg_core_1.jsonb)('metadata'),
    timestamp: (0, pg_core_1.timestamp)('timestamp').defaultNow(),
}, (table) => ({
    userActionIdx: (0, pg_core_1.index)('user_action_idx').on(table.userId, table.action),
}));
exports.auditLogsRelations = (0, drizzle_orm_1.relations)(exports.auditLogs, ({ one }) => ({
    user: one(exports.users, {
        fields: [exports.auditLogs.userId],
        references: [exports.users.id],
    }),
}));
