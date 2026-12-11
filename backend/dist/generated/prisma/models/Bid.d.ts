import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type BidModel = runtime.Types.Result.DefaultSelection<Prisma.$BidPayload>;
export type AggregateBid = {
    _count: BidCountAggregateOutputType | null;
    _avg: BidAvgAggregateOutputType | null;
    _sum: BidSumAggregateOutputType | null;
    _min: BidMinAggregateOutputType | null;
    _max: BidMaxAggregateOutputType | null;
};
export type BidAvgAggregateOutputType = {
    lotId: number | null;
    amount: number | null;
};
export type BidSumAggregateOutputType = {
    lotId: number | null;
    amount: number | null;
};
export type BidMinAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    bidderId: string | null;
    amount: number | null;
    isAuto: boolean | null;
    idempotencyKey: string | null;
    createdAt: Date | null;
};
export type BidMaxAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    bidderId: string | null;
    amount: number | null;
    isAuto: boolean | null;
    idempotencyKey: string | null;
    createdAt: Date | null;
};
export type BidCountAggregateOutputType = {
    id: number;
    lotId: number;
    bidderId: number;
    amount: number;
    isAuto: number;
    idempotencyKey: number;
    createdAt: number;
    _all: number;
};
export type BidAvgAggregateInputType = {
    lotId?: true;
    amount?: true;
};
export type BidSumAggregateInputType = {
    lotId?: true;
    amount?: true;
};
export type BidMinAggregateInputType = {
    id?: true;
    lotId?: true;
    bidderId?: true;
    amount?: true;
    isAuto?: true;
    idempotencyKey?: true;
    createdAt?: true;
};
export type BidMaxAggregateInputType = {
    id?: true;
    lotId?: true;
    bidderId?: true;
    amount?: true;
    isAuto?: true;
    idempotencyKey?: true;
    createdAt?: true;
};
export type BidCountAggregateInputType = {
    id?: true;
    lotId?: true;
    bidderId?: true;
    amount?: true;
    isAuto?: true;
    idempotencyKey?: true;
    createdAt?: true;
    _all?: true;
};
export type BidAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BidWhereInput;
    orderBy?: Prisma.BidOrderByWithRelationInput | Prisma.BidOrderByWithRelationInput[];
    cursor?: Prisma.BidWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | BidCountAggregateInputType;
    _avg?: BidAvgAggregateInputType;
    _sum?: BidSumAggregateInputType;
    _min?: BidMinAggregateInputType;
    _max?: BidMaxAggregateInputType;
};
export type GetBidAggregateType<T extends BidAggregateArgs> = {
    [P in keyof T & keyof AggregateBid]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateBid[P]> : Prisma.GetScalarType<T[P], AggregateBid[P]>;
};
export type BidGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BidWhereInput;
    orderBy?: Prisma.BidOrderByWithAggregationInput | Prisma.BidOrderByWithAggregationInput[];
    by: Prisma.BidScalarFieldEnum[] | Prisma.BidScalarFieldEnum;
    having?: Prisma.BidScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: BidCountAggregateInputType | true;
    _avg?: BidAvgAggregateInputType;
    _sum?: BidSumAggregateInputType;
    _min?: BidMinAggregateInputType;
    _max?: BidMaxAggregateInputType;
};
export type BidGroupByOutputType = {
    id: string;
    lotId: number;
    bidderId: string;
    amount: number;
    isAuto: boolean;
    idempotencyKey: string;
    createdAt: Date;
    _count: BidCountAggregateOutputType | null;
    _avg: BidAvgAggregateOutputType | null;
    _sum: BidSumAggregateOutputType | null;
    _min: BidMinAggregateOutputType | null;
    _max: BidMaxAggregateOutputType | null;
};
export type GetBidGroupByPayload<T extends BidGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<BidGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof BidGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], BidGroupByOutputType[P]> : Prisma.GetScalarType<T[P], BidGroupByOutputType[P]>;
}>>;
export type BidWhereInput = {
    AND?: Prisma.BidWhereInput | Prisma.BidWhereInput[];
    OR?: Prisma.BidWhereInput[];
    NOT?: Prisma.BidWhereInput | Prisma.BidWhereInput[];
    id?: Prisma.UuidFilter<"Bid"> | string;
    lotId?: Prisma.IntFilter<"Bid"> | number;
    bidderId?: Prisma.UuidFilter<"Bid"> | string;
    amount?: Prisma.IntFilter<"Bid"> | number;
    isAuto?: Prisma.BoolFilter<"Bid"> | boolean;
    idempotencyKey?: Prisma.StringFilter<"Bid"> | string;
    createdAt?: Prisma.DateTimeFilter<"Bid"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
    bidder?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
};
export type BidOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    bidderId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    isAuto?: Prisma.SortOrder;
    idempotencyKey?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    lot?: Prisma.LotOrderByWithRelationInput;
    bidder?: Prisma.UserOrderByWithRelationInput;
};
export type BidWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    bidderId_idempotencyKey?: Prisma.BidBidderIdIdempotencyKeyCompoundUniqueInput;
    lotId_amount?: Prisma.BidLotIdAmountCompoundUniqueInput;
    AND?: Prisma.BidWhereInput | Prisma.BidWhereInput[];
    OR?: Prisma.BidWhereInput[];
    NOT?: Prisma.BidWhereInput | Prisma.BidWhereInput[];
    lotId?: Prisma.IntFilter<"Bid"> | number;
    bidderId?: Prisma.UuidFilter<"Bid"> | string;
    amount?: Prisma.IntFilter<"Bid"> | number;
    isAuto?: Prisma.BoolFilter<"Bid"> | boolean;
    idempotencyKey?: Prisma.StringFilter<"Bid"> | string;
    createdAt?: Prisma.DateTimeFilter<"Bid"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
    bidder?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
}, "id" | "bidderId_idempotencyKey" | "lotId_amount">;
export type BidOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    bidderId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    isAuto?: Prisma.SortOrder;
    idempotencyKey?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.BidCountOrderByAggregateInput;
    _avg?: Prisma.BidAvgOrderByAggregateInput;
    _max?: Prisma.BidMaxOrderByAggregateInput;
    _min?: Prisma.BidMinOrderByAggregateInput;
    _sum?: Prisma.BidSumOrderByAggregateInput;
};
export type BidScalarWhereWithAggregatesInput = {
    AND?: Prisma.BidScalarWhereWithAggregatesInput | Prisma.BidScalarWhereWithAggregatesInput[];
    OR?: Prisma.BidScalarWhereWithAggregatesInput[];
    NOT?: Prisma.BidScalarWhereWithAggregatesInput | Prisma.BidScalarWhereWithAggregatesInput[];
    id?: Prisma.UuidWithAggregatesFilter<"Bid"> | string;
    lotId?: Prisma.IntWithAggregatesFilter<"Bid"> | number;
    bidderId?: Prisma.UuidWithAggregatesFilter<"Bid"> | string;
    amount?: Prisma.IntWithAggregatesFilter<"Bid"> | number;
    isAuto?: Prisma.BoolWithAggregatesFilter<"Bid"> | boolean;
    idempotencyKey?: Prisma.StringWithAggregatesFilter<"Bid"> | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Bid"> | Date | string;
};
export type BidCreateInput = {
    id?: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutBidsInput;
    bidder: Prisma.UserCreateNestedOneWithoutBidsInput;
};
export type BidUncheckedCreateInput = {
    id?: string;
    lotId: number;
    bidderId: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutBidsNestedInput;
    bidder?: Prisma.UserUpdateOneRequiredWithoutBidsNestedInput;
};
export type BidUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    bidderId?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidCreateManyInput = {
    id?: string;
    lotId: number;
    bidderId: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    bidderId?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidListRelationFilter = {
    every?: Prisma.BidWhereInput;
    some?: Prisma.BidWhereInput;
    none?: Prisma.BidWhereInput;
};
export type BidOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type BidBidderIdIdempotencyKeyCompoundUniqueInput = {
    bidderId: string;
    idempotencyKey: string;
};
export type BidLotIdAmountCompoundUniqueInput = {
    lotId: number;
    amount: number;
};
export type BidCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    bidderId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    isAuto?: Prisma.SortOrder;
    idempotencyKey?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type BidAvgOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
};
export type BidMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    bidderId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    isAuto?: Prisma.SortOrder;
    idempotencyKey?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type BidMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    bidderId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    isAuto?: Prisma.SortOrder;
    idempotencyKey?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type BidSumOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
};
export type BidCreateNestedManyWithoutBidderInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput> | Prisma.BidCreateWithoutBidderInput[] | Prisma.BidUncheckedCreateWithoutBidderInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutBidderInput | Prisma.BidCreateOrConnectWithoutBidderInput[];
    createMany?: Prisma.BidCreateManyBidderInputEnvelope;
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
};
export type BidUncheckedCreateNestedManyWithoutBidderInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput> | Prisma.BidCreateWithoutBidderInput[] | Prisma.BidUncheckedCreateWithoutBidderInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutBidderInput | Prisma.BidCreateOrConnectWithoutBidderInput[];
    createMany?: Prisma.BidCreateManyBidderInputEnvelope;
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
};
export type BidUpdateManyWithoutBidderNestedInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput> | Prisma.BidCreateWithoutBidderInput[] | Prisma.BidUncheckedCreateWithoutBidderInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutBidderInput | Prisma.BidCreateOrConnectWithoutBidderInput[];
    upsert?: Prisma.BidUpsertWithWhereUniqueWithoutBidderInput | Prisma.BidUpsertWithWhereUniqueWithoutBidderInput[];
    createMany?: Prisma.BidCreateManyBidderInputEnvelope;
    set?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    disconnect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    delete?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    update?: Prisma.BidUpdateWithWhereUniqueWithoutBidderInput | Prisma.BidUpdateWithWhereUniqueWithoutBidderInput[];
    updateMany?: Prisma.BidUpdateManyWithWhereWithoutBidderInput | Prisma.BidUpdateManyWithWhereWithoutBidderInput[];
    deleteMany?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
};
export type BidUncheckedUpdateManyWithoutBidderNestedInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput> | Prisma.BidCreateWithoutBidderInput[] | Prisma.BidUncheckedCreateWithoutBidderInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutBidderInput | Prisma.BidCreateOrConnectWithoutBidderInput[];
    upsert?: Prisma.BidUpsertWithWhereUniqueWithoutBidderInput | Prisma.BidUpsertWithWhereUniqueWithoutBidderInput[];
    createMany?: Prisma.BidCreateManyBidderInputEnvelope;
    set?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    disconnect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    delete?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    update?: Prisma.BidUpdateWithWhereUniqueWithoutBidderInput | Prisma.BidUpdateWithWhereUniqueWithoutBidderInput[];
    updateMany?: Prisma.BidUpdateManyWithWhereWithoutBidderInput | Prisma.BidUpdateManyWithWhereWithoutBidderInput[];
    deleteMany?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
};
export type BidCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput> | Prisma.BidCreateWithoutLotInput[] | Prisma.BidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutLotInput | Prisma.BidCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.BidCreateManyLotInputEnvelope;
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
};
export type BidUncheckedCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput> | Prisma.BidCreateWithoutLotInput[] | Prisma.BidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutLotInput | Prisma.BidCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.BidCreateManyLotInputEnvelope;
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
};
export type BidUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput> | Prisma.BidCreateWithoutLotInput[] | Prisma.BidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutLotInput | Prisma.BidCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.BidUpsertWithWhereUniqueWithoutLotInput | Prisma.BidUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.BidCreateManyLotInputEnvelope;
    set?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    disconnect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    delete?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    update?: Prisma.BidUpdateWithWhereUniqueWithoutLotInput | Prisma.BidUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.BidUpdateManyWithWhereWithoutLotInput | Prisma.BidUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
};
export type BidUncheckedUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput> | Prisma.BidCreateWithoutLotInput[] | Prisma.BidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.BidCreateOrConnectWithoutLotInput | Prisma.BidCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.BidUpsertWithWhereUniqueWithoutLotInput | Prisma.BidUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.BidCreateManyLotInputEnvelope;
    set?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    disconnect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    delete?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    connect?: Prisma.BidWhereUniqueInput | Prisma.BidWhereUniqueInput[];
    update?: Prisma.BidUpdateWithWhereUniqueWithoutLotInput | Prisma.BidUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.BidUpdateManyWithWhereWithoutLotInput | Prisma.BidUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
};
export type BidCreateWithoutBidderInput = {
    id?: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutBidsInput;
};
export type BidUncheckedCreateWithoutBidderInput = {
    id?: string;
    lotId: number;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidCreateOrConnectWithoutBidderInput = {
    where: Prisma.BidWhereUniqueInput;
    create: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput>;
};
export type BidCreateManyBidderInputEnvelope = {
    data: Prisma.BidCreateManyBidderInput | Prisma.BidCreateManyBidderInput[];
    skipDuplicates?: boolean;
};
export type BidUpsertWithWhereUniqueWithoutBidderInput = {
    where: Prisma.BidWhereUniqueInput;
    update: Prisma.XOR<Prisma.BidUpdateWithoutBidderInput, Prisma.BidUncheckedUpdateWithoutBidderInput>;
    create: Prisma.XOR<Prisma.BidCreateWithoutBidderInput, Prisma.BidUncheckedCreateWithoutBidderInput>;
};
export type BidUpdateWithWhereUniqueWithoutBidderInput = {
    where: Prisma.BidWhereUniqueInput;
    data: Prisma.XOR<Prisma.BidUpdateWithoutBidderInput, Prisma.BidUncheckedUpdateWithoutBidderInput>;
};
export type BidUpdateManyWithWhereWithoutBidderInput = {
    where: Prisma.BidScalarWhereInput;
    data: Prisma.XOR<Prisma.BidUpdateManyMutationInput, Prisma.BidUncheckedUpdateManyWithoutBidderInput>;
};
export type BidScalarWhereInput = {
    AND?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
    OR?: Prisma.BidScalarWhereInput[];
    NOT?: Prisma.BidScalarWhereInput | Prisma.BidScalarWhereInput[];
    id?: Prisma.UuidFilter<"Bid"> | string;
    lotId?: Prisma.IntFilter<"Bid"> | number;
    bidderId?: Prisma.UuidFilter<"Bid"> | string;
    amount?: Prisma.IntFilter<"Bid"> | number;
    isAuto?: Prisma.BoolFilter<"Bid"> | boolean;
    idempotencyKey?: Prisma.StringFilter<"Bid"> | string;
    createdAt?: Prisma.DateTimeFilter<"Bid"> | Date | string;
};
export type BidCreateWithoutLotInput = {
    id?: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
    bidder: Prisma.UserCreateNestedOneWithoutBidsInput;
};
export type BidUncheckedCreateWithoutLotInput = {
    id?: string;
    bidderId: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidCreateOrConnectWithoutLotInput = {
    where: Prisma.BidWhereUniqueInput;
    create: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput>;
};
export type BidCreateManyLotInputEnvelope = {
    data: Prisma.BidCreateManyLotInput | Prisma.BidCreateManyLotInput[];
    skipDuplicates?: boolean;
};
export type BidUpsertWithWhereUniqueWithoutLotInput = {
    where: Prisma.BidWhereUniqueInput;
    update: Prisma.XOR<Prisma.BidUpdateWithoutLotInput, Prisma.BidUncheckedUpdateWithoutLotInput>;
    create: Prisma.XOR<Prisma.BidCreateWithoutLotInput, Prisma.BidUncheckedCreateWithoutLotInput>;
};
export type BidUpdateWithWhereUniqueWithoutLotInput = {
    where: Prisma.BidWhereUniqueInput;
    data: Prisma.XOR<Prisma.BidUpdateWithoutLotInput, Prisma.BidUncheckedUpdateWithoutLotInput>;
};
export type BidUpdateManyWithWhereWithoutLotInput = {
    where: Prisma.BidScalarWhereInput;
    data: Prisma.XOR<Prisma.BidUpdateManyMutationInput, Prisma.BidUncheckedUpdateManyWithoutLotInput>;
};
export type BidCreateManyBidderInput = {
    id?: string;
    lotId: number;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidUpdateWithoutBidderInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutBidsNestedInput;
};
export type BidUncheckedUpdateWithoutBidderInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidUncheckedUpdateManyWithoutBidderInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidCreateManyLotInput = {
    id?: string;
    bidderId: string;
    amount: number;
    isAuto?: boolean;
    idempotencyKey: string;
    createdAt?: Date | string;
};
export type BidUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    bidder?: Prisma.UserUpdateOneRequiredWithoutBidsNestedInput;
};
export type BidUncheckedUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    bidderId?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidUncheckedUpdateManyWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    bidderId?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.IntFieldUpdateOperationsInput | number;
    isAuto?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    idempotencyKey?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type BidSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    bidderId?: boolean;
    amount?: boolean;
    isAuto?: boolean;
    idempotencyKey?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["bid"]>;
export type BidSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    bidderId?: boolean;
    amount?: boolean;
    isAuto?: boolean;
    idempotencyKey?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["bid"]>;
export type BidSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    bidderId?: boolean;
    amount?: boolean;
    isAuto?: boolean;
    idempotencyKey?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["bid"]>;
export type BidSelectScalar = {
    id?: boolean;
    lotId?: boolean;
    bidderId?: boolean;
    amount?: boolean;
    isAuto?: boolean;
    idempotencyKey?: boolean;
    createdAt?: boolean;
};
export type BidOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "lotId" | "bidderId" | "amount" | "isAuto" | "idempotencyKey" | "createdAt", ExtArgs["result"]["bid"]>;
export type BidInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type BidIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type BidIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    bidder?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $BidPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Bid";
    objects: {
        lot: Prisma.$LotPayload<ExtArgs>;
        bidder: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        lotId: number;
        bidderId: string;
        amount: number;
        isAuto: boolean;
        idempotencyKey: string;
        createdAt: Date;
    }, ExtArgs["result"]["bid"]>;
    composites: {};
};
export type BidGetPayload<S extends boolean | null | undefined | BidDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$BidPayload, S>;
export type BidCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<BidFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: BidCountAggregateInputType | true;
};
export interface BidDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Bid'];
        meta: {
            name: 'Bid';
        };
    };
    findUnique<T extends BidFindUniqueArgs>(args: Prisma.SelectSubset<T, BidFindUniqueArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends BidFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, BidFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends BidFindFirstArgs>(args?: Prisma.SelectSubset<T, BidFindFirstArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends BidFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, BidFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends BidFindManyArgs>(args?: Prisma.SelectSubset<T, BidFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends BidCreateArgs>(args: Prisma.SelectSubset<T, BidCreateArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends BidCreateManyArgs>(args?: Prisma.SelectSubset<T, BidCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends BidCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, BidCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends BidDeleteArgs>(args: Prisma.SelectSubset<T, BidDeleteArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends BidUpdateArgs>(args: Prisma.SelectSubset<T, BidUpdateArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends BidDeleteManyArgs>(args?: Prisma.SelectSubset<T, BidDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends BidUpdateManyArgs>(args: Prisma.SelectSubset<T, BidUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends BidUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, BidUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends BidUpsertArgs>(args: Prisma.SelectSubset<T, BidUpsertArgs<ExtArgs>>): Prisma.Prisma__BidClient<runtime.Types.Result.GetResult<Prisma.$BidPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends BidCountArgs>(args?: Prisma.Subset<T, BidCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], BidCountAggregateOutputType> : number>;
    aggregate<T extends BidAggregateArgs>(args: Prisma.Subset<T, BidAggregateArgs>): Prisma.PrismaPromise<GetBidAggregateType<T>>;
    groupBy<T extends BidGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: BidGroupByArgs['orderBy'];
    } : {
        orderBy?: BidGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, BidGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBidGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: BidFieldRefs;
}
export interface Prisma__BidClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    lot<T extends Prisma.LotDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LotDefaultArgs<ExtArgs>>): Prisma.Prisma__LotClient<runtime.Types.Result.GetResult<Prisma.$LotPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    bidder<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface BidFieldRefs {
    readonly id: Prisma.FieldRef<"Bid", 'String'>;
    readonly lotId: Prisma.FieldRef<"Bid", 'Int'>;
    readonly bidderId: Prisma.FieldRef<"Bid", 'String'>;
    readonly amount: Prisma.FieldRef<"Bid", 'Int'>;
    readonly isAuto: Prisma.FieldRef<"Bid", 'Boolean'>;
    readonly idempotencyKey: Prisma.FieldRef<"Bid", 'String'>;
    readonly createdAt: Prisma.FieldRef<"Bid", 'DateTime'>;
}
export type BidFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where: Prisma.BidWhereUniqueInput;
};
export type BidFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where: Prisma.BidWhereUniqueInput;
};
export type BidFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where?: Prisma.BidWhereInput;
    orderBy?: Prisma.BidOrderByWithRelationInput | Prisma.BidOrderByWithRelationInput[];
    cursor?: Prisma.BidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BidScalarFieldEnum | Prisma.BidScalarFieldEnum[];
};
export type BidFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where?: Prisma.BidWhereInput;
    orderBy?: Prisma.BidOrderByWithRelationInput | Prisma.BidOrderByWithRelationInput[];
    cursor?: Prisma.BidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BidScalarFieldEnum | Prisma.BidScalarFieldEnum[];
};
export type BidFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where?: Prisma.BidWhereInput;
    orderBy?: Prisma.BidOrderByWithRelationInput | Prisma.BidOrderByWithRelationInput[];
    cursor?: Prisma.BidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.BidScalarFieldEnum | Prisma.BidScalarFieldEnum[];
};
export type BidCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BidCreateInput, Prisma.BidUncheckedCreateInput>;
};
export type BidCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.BidCreateManyInput | Prisma.BidCreateManyInput[];
    skipDuplicates?: boolean;
};
export type BidCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    data: Prisma.BidCreateManyInput | Prisma.BidCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.BidIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type BidUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BidUpdateInput, Prisma.BidUncheckedUpdateInput>;
    where: Prisma.BidWhereUniqueInput;
};
export type BidUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.BidUpdateManyMutationInput, Prisma.BidUncheckedUpdateManyInput>;
    where?: Prisma.BidWhereInput;
    limit?: number;
};
export type BidUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.BidUpdateManyMutationInput, Prisma.BidUncheckedUpdateManyInput>;
    where?: Prisma.BidWhereInput;
    limit?: number;
    include?: Prisma.BidIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type BidUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where: Prisma.BidWhereUniqueInput;
    create: Prisma.XOR<Prisma.BidCreateInput, Prisma.BidUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.BidUpdateInput, Prisma.BidUncheckedUpdateInput>;
};
export type BidDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
    where: Prisma.BidWhereUniqueInput;
};
export type BidDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.BidWhereInput;
    limit?: number;
};
export type BidDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.BidSelect<ExtArgs> | null;
    omit?: Prisma.BidOmit<ExtArgs> | null;
    include?: Prisma.BidInclude<ExtArgs> | null;
};
