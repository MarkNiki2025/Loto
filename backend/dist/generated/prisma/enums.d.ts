export declare const UserRole: {
    readonly BIDDER: "BIDDER";
    readonly SELLER: "SELLER";
    readonly ADMIN: "ADMIN";
};
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export declare const LotStatus: {
    readonly DRAFT: "DRAFT";
    readonly MODERATION: "MODERATION";
    readonly SCHEDULED: "SCHEDULED";
    readonly LIVE: "LIVE";
    readonly SOLD: "SOLD";
    readonly UNSOLD: "UNSOLD";
    readonly CANCELLED: "CANCELLED";
};
export type LotStatus = (typeof LotStatus)[keyof typeof LotStatus];
export declare const WalletTransactionType: {
    readonly DEPOSIT: "DEPOSIT";
    readonly FREEZE: "FREEZE";
    readonly UNFREEZE: "UNFREEZE";
    readonly CHARGE: "CHARGE";
    readonly PAYOUT: "PAYOUT";
};
export type WalletTransactionType = (typeof WalletTransactionType)[keyof typeof WalletTransactionType];
export declare const NotificationType: {
    readonly OUTBID: "OUTBID";
    readonly WON: "WON";
    readonly LOT_ENDING: "LOT_ENDING";
    readonly LOT_SOLD: "LOT_SOLD";
    readonly LOT_APPROVED: "LOT_APPROVED";
    readonly LOT_REJECTED: "LOT_REJECTED";
};
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
