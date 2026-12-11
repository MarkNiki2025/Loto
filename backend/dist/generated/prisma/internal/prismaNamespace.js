import * as runtime from "@prisma/client/runtime/client";
export const PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
export const PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
export const PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
export const PrismaClientInitializationError = runtime.PrismaClientInitializationError;
export const PrismaClientValidationError = runtime.PrismaClientValidationError;
export const sql = runtime.sqltag;
export const empty = runtime.empty;
export const join = runtime.join;
export const raw = runtime.raw;
export const Sql = runtime.Sql;
export const Decimal = runtime.Decimal;
export const getExtensionContext = runtime.Extensions.getExtensionContext;
export const prismaVersion = {
    client: "7.10.1",
    engine: "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8"
};
export const NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
export const DbNull = runtime.DbNull;
export const JsonNull = runtime.JsonNull;
export const AnyNull = runtime.AnyNull;
export const ModelName = {
    User: 'User',
    RefreshToken: 'RefreshToken',
    Wallet: 'Wallet',
    WalletTransaction: 'WalletTransaction',
    Category: 'Category',
    Lot: 'Lot',
    LotImage: 'LotImage',
    Bid: 'Bid',
    AutoBid: 'AutoBid',
    LotEvent: 'LotEvent',
    Notification: 'Notification',
    AuditLog: 'AuditLog'
};
export const TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
export const UserScalarFieldEnum = {
    id: 'id',
    email: 'email',
    username: 'username',
    passwordHash: 'passwordHash',
    role: 'role',
    isBlocked: 'isBlocked',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const RefreshTokenScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    tokenHash: 'tokenHash',
    expiresAt: 'expiresAt',
    revokedAt: 'revokedAt',
    createdAt: 'createdAt'
};
export const WalletScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    balance: 'balance',
    frozen: 'frozen',
    updatedAt: 'updatedAt'
};
export const WalletTransactionScalarFieldEnum = {
    id: 'id',
    walletId: 'walletId',
    type: 'type',
    amount: 'amount',
    balanceAfter: 'balanceAfter',
    frozenAfter: 'frozenAfter',
    lotId: 'lotId',
    createdAt: 'createdAt'
};
export const CategoryScalarFieldEnum = {
    id: 'id',
    slug: 'slug',
    nameUk: 'nameUk',
    nameEn: 'nameEn'
};
export const LotScalarFieldEnum = {
    id: 'id',
    sellerId: 'sellerId',
    categoryId: 'categoryId',
    title: 'title',
    description: 'description',
    status: 'status',
    startPrice: 'startPrice',
    minStep: 'minStep',
    currentPrice: 'currentPrice',
    bidCount: 'bidCount',
    startsAt: 'startsAt',
    endsAt: 'endsAt',
    extensionCount: 'extensionCount',
    winnerId: 'winnerId',
    rejectReason: 'rejectReason',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const LotImageScalarFieldEnum = {
    id: 'id',
    lotId: 'lotId',
    position: 'position',
    path: 'path',
    thumbPath: 'thumbPath',
    mimeType: 'mimeType',
    size: 'size',
    createdAt: 'createdAt'
};
export const BidScalarFieldEnum = {
    id: 'id',
    lotId: 'lotId',
    bidderId: 'bidderId',
    amount: 'amount',
    isAuto: 'isAuto',
    idempotencyKey: 'idempotencyKey',
    createdAt: 'createdAt'
};
export const AutoBidScalarFieldEnum = {
    id: 'id',
    lotId: 'lotId',
    userId: 'userId',
    maxAmount: 'maxAmount',
    isActive: 'isActive',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const LotEventScalarFieldEnum = {
    id: 'id',
    lotId: 'lotId',
    type: 'type',
    payload: 'payload',
    createdAt: 'createdAt'
};
export const NotificationScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    type: 'type',
    lotId: 'lotId',
    payload: 'payload',
    readAt: 'readAt',
    createdAt: 'createdAt'
};
export const AuditLogScalarFieldEnum = {
    id: 'id',
    actorId: 'actorId',
    action: 'action',
    targetType: 'targetType',
    targetId: 'targetId',
    meta: 'meta',
    createdAt: 'createdAt'
};
export const SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
export const JsonNullValueInput = {
    JsonNull: JsonNull
};
export const NullableJsonNullValueInput = {
    DbNull: DbNull,
    JsonNull: JsonNull
};
export const QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
export const NullsOrder = {
    first: 'first',
    last: 'last'
};
export const JsonNullValueFilter = {
    DbNull: DbNull,
    JsonNull: JsonNull,
    AnyNull: AnyNull
};
export const defineExtension = runtime.Extensions.defineExtension;
//# sourceMappingURL=prismaNamespace.js.map