import * as runtime from "@prisma/client/runtime/index-browser";
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: import("@prisma/client-runtime-utils").DbNullClass;
export declare const JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
export declare const AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
export declare const ModelName: {
    readonly User: "User";
    readonly RefreshToken: "RefreshToken";
    readonly Wallet: "Wallet";
    readonly WalletTransaction: "WalletTransaction";
    readonly Category: "Category";
    readonly Lot: "Lot";
    readonly LotImage: "LotImage";
    readonly Bid: "Bid";
    readonly AutoBid: "AutoBid";
    readonly LotEvent: "LotEvent";
    readonly Notification: "Notification";
    readonly AuditLog: "AuditLog";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const UserScalarFieldEnum: {
    readonly id: "id";
    readonly email: "email";
    readonly username: "username";
    readonly passwordHash: "passwordHash";
    readonly role: "role";
    readonly isBlocked: "isBlocked";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum];
export declare const RefreshTokenScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly tokenHash: "tokenHash";
    readonly expiresAt: "expiresAt";
    readonly revokedAt: "revokedAt";
    readonly createdAt: "createdAt";
};
export type RefreshTokenScalarFieldEnum = (typeof RefreshTokenScalarFieldEnum)[keyof typeof RefreshTokenScalarFieldEnum];
export declare const WalletScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly balance: "balance";
    readonly frozen: "frozen";
    readonly updatedAt: "updatedAt";
};
export type WalletScalarFieldEnum = (typeof WalletScalarFieldEnum)[keyof typeof WalletScalarFieldEnum];
export declare const WalletTransactionScalarFieldEnum: {
    readonly id: "id";
    readonly walletId: "walletId";
    readonly type: "type";
    readonly amount: "amount";
    readonly balanceAfter: "balanceAfter";
    readonly frozenAfter: "frozenAfter";
    readonly lotId: "lotId";
    readonly createdAt: "createdAt";
};
export type WalletTransactionScalarFieldEnum = (typeof WalletTransactionScalarFieldEnum)[keyof typeof WalletTransactionScalarFieldEnum];
export declare const CategoryScalarFieldEnum: {
    readonly id: "id";
    readonly slug: "slug";
    readonly nameUk: "nameUk";
    readonly nameEn: "nameEn";
};
export type CategoryScalarFieldEnum = (typeof CategoryScalarFieldEnum)[keyof typeof CategoryScalarFieldEnum];
export declare const LotScalarFieldEnum: {
    readonly id: "id";
    readonly sellerId: "sellerId";
    readonly categoryId: "categoryId";
    readonly title: "title";
    readonly description: "description";
    readonly status: "status";
    readonly startPrice: "startPrice";
    readonly minStep: "minStep";
    readonly currentPrice: "currentPrice";
    readonly bidCount: "bidCount";
    readonly startsAt: "startsAt";
    readonly endsAt: "endsAt";
    readonly extensionCount: "extensionCount";
    readonly winnerId: "winnerId";
    readonly rejectReason: "rejectReason";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type LotScalarFieldEnum = (typeof LotScalarFieldEnum)[keyof typeof LotScalarFieldEnum];
export declare const LotImageScalarFieldEnum: {
    readonly id: "id";
    readonly lotId: "lotId";
    readonly position: "position";
    readonly path: "path";
    readonly thumbPath: "thumbPath";
    readonly mimeType: "mimeType";
    readonly size: "size";
    readonly createdAt: "createdAt";
};
export type LotImageScalarFieldEnum = (typeof LotImageScalarFieldEnum)[keyof typeof LotImageScalarFieldEnum];
export declare const BidScalarFieldEnum: {
    readonly id: "id";
    readonly lotId: "lotId";
    readonly bidderId: "bidderId";
    readonly amount: "amount";
    readonly isAuto: "isAuto";
    readonly idempotencyKey: "idempotencyKey";
    readonly createdAt: "createdAt";
};
export type BidScalarFieldEnum = (typeof BidScalarFieldEnum)[keyof typeof BidScalarFieldEnum];
export declare const AutoBidScalarFieldEnum: {
    readonly id: "id";
    readonly lotId: "lotId";
    readonly userId: "userId";
    readonly maxAmount: "maxAmount";
    readonly isActive: "isActive";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type AutoBidScalarFieldEnum = (typeof AutoBidScalarFieldEnum)[keyof typeof AutoBidScalarFieldEnum];
export declare const LotEventScalarFieldEnum: {
    readonly id: "id";
    readonly lotId: "lotId";
    readonly type: "type";
    readonly payload: "payload";
    readonly createdAt: "createdAt";
};
export type LotEventScalarFieldEnum = (typeof LotEventScalarFieldEnum)[keyof typeof LotEventScalarFieldEnum];
export declare const NotificationScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly type: "type";
    readonly lotId: "lotId";
    readonly payload: "payload";
    readonly readAt: "readAt";
    readonly createdAt: "createdAt";
};
export type NotificationScalarFieldEnum = (typeof NotificationScalarFieldEnum)[keyof typeof NotificationScalarFieldEnum];
export declare const AuditLogScalarFieldEnum: {
    readonly id: "id";
    readonly actorId: "actorId";
    readonly action: "action";
    readonly targetType: "targetType";
    readonly targetId: "targetId";
    readonly meta: "meta";
    readonly createdAt: "createdAt";
};
export type AuditLogScalarFieldEnum = (typeof AuditLogScalarFieldEnum)[keyof typeof AuditLogScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const JsonNullValueInput: {
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
};
export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput];
export declare const NullableJsonNullValueInput: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
};
export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
export declare const JsonNullValueFilter: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
    readonly AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
};
export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];
