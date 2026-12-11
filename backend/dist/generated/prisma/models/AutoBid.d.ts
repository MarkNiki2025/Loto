import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type AutoBidModel = runtime.Types.Result.DefaultSelection<Prisma.$AutoBidPayload>;
export type AggregateAutoBid = {
    _count: AutoBidCountAggregateOutputType | null;
    _avg: AutoBidAvgAggregateOutputType | null;
    _sum: AutoBidSumAggregateOutputType | null;
    _min: AutoBidMinAggregateOutputType | null;
    _max: AutoBidMaxAggregateOutputType | null;
};
export type AutoBidAvgAggregateOutputType = {
    lotId: number | null;
    maxAmount: number | null;
};
export type AutoBidSumAggregateOutputType = {
    lotId: number | null;
    maxAmount: number | null;
};
export type AutoBidMinAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    userId: string | null;
    maxAmount: number | null;
    isActive: boolean | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type AutoBidMaxAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    userId: string | null;
    maxAmount: number | null;
    isActive: boolean | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type AutoBidCountAggregateOutputType = {
    id: number;
    lotId: number;
    userId: number;
    maxAmount: number;
    isActive: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type AutoBidAvgAggregateInputType = {
    lotId?: true;
    maxAmount?: true;
};
export type AutoBidSumAggregateInputType = {
    lotId?: true;
    maxAmount?: true;
};
export type AutoBidMinAggregateInputType = {
    id?: true;
    lotId?: true;
    userId?: true;
    maxAmount?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type AutoBidMaxAggregateInputType = {
    id?: true;
    lotId?: true;
    userId?: true;
    maxAmount?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type AutoBidCountAggregateInputType = {
    id?: true;
    lotId?: true;
    userId?: true;
    maxAmount?: true;
    isActive?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type AutoBidAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AutoBidWhereInput;
    orderBy?: Prisma.AutoBidOrderByWithRelationInput | Prisma.AutoBidOrderByWithRelationInput[];
    cursor?: Prisma.AutoBidWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | AutoBidCountAggregateInputType;
    _avg?: AutoBidAvgAggregateInputType;
    _sum?: AutoBidSumAggregateInputType;
    _min?: AutoBidMinAggregateInputType;
    _max?: AutoBidMaxAggregateInputType;
};
export type GetAutoBidAggregateType<T extends AutoBidAggregateArgs> = {
    [P in keyof T & keyof AggregateAutoBid]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateAutoBid[P]> : Prisma.GetScalarType<T[P], AggregateAutoBid[P]>;
};
export type AutoBidGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AutoBidWhereInput;
    orderBy?: Prisma.AutoBidOrderByWithAggregationInput | Prisma.AutoBidOrderByWithAggregationInput[];
    by: Prisma.AutoBidScalarFieldEnum[] | Prisma.AutoBidScalarFieldEnum;
    having?: Prisma.AutoBidScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: AutoBidCountAggregateInputType | true;
    _avg?: AutoBidAvgAggregateInputType;
    _sum?: AutoBidSumAggregateInputType;
    _min?: AutoBidMinAggregateInputType;
    _max?: AutoBidMaxAggregateInputType;
};
export type AutoBidGroupByOutputType = {
    id: string;
    lotId: number;
    userId: string;
    maxAmount: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count: AutoBidCountAggregateOutputType | null;
    _avg: AutoBidAvgAggregateOutputType | null;
    _sum: AutoBidSumAggregateOutputType | null;
    _min: AutoBidMinAggregateOutputType | null;
    _max: AutoBidMaxAggregateOutputType | null;
};
export type GetAutoBidGroupByPayload<T extends AutoBidGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<AutoBidGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof AutoBidGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], AutoBidGroupByOutputType[P]> : Prisma.GetScalarType<T[P], AutoBidGroupByOutputType[P]>;
}>>;
export type AutoBidWhereInput = {
    AND?: Prisma.AutoBidWhereInput | Prisma.AutoBidWhereInput[];
    OR?: Prisma.AutoBidWhereInput[];
    NOT?: Prisma.AutoBidWhereInput | Prisma.AutoBidWhereInput[];
    id?: Prisma.UuidFilter<"AutoBid"> | string;
    lotId?: Prisma.IntFilter<"AutoBid"> | number;
    userId?: Prisma.UuidFilter<"AutoBid"> | string;
    maxAmount?: Prisma.IntFilter<"AutoBid"> | number;
    isActive?: Prisma.BoolFilter<"AutoBid"> | boolean;
    createdAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
    user?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
};
export type AutoBidOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    userId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    lot?: Prisma.LotOrderByWithRelationInput;
    user?: Prisma.UserOrderByWithRelationInput;
};
export type AutoBidWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    lotId_userId?: Prisma.AutoBidLotIdUserIdCompoundUniqueInput;
    AND?: Prisma.AutoBidWhereInput | Prisma.AutoBidWhereInput[];
    OR?: Prisma.AutoBidWhereInput[];
    NOT?: Prisma.AutoBidWhereInput | Prisma.AutoBidWhereInput[];
    lotId?: Prisma.IntFilter<"AutoBid"> | number;
    userId?: Prisma.UuidFilter<"AutoBid"> | string;
    maxAmount?: Prisma.IntFilter<"AutoBid"> | number;
    isActive?: Prisma.BoolFilter<"AutoBid"> | boolean;
    createdAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
    user?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
}, "id" | "lotId_userId">;
export type AutoBidOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    userId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.AutoBidCountOrderByAggregateInput;
    _avg?: Prisma.AutoBidAvgOrderByAggregateInput;
    _max?: Prisma.AutoBidMaxOrderByAggregateInput;
    _min?: Prisma.AutoBidMinOrderByAggregateInput;
    _sum?: Prisma.AutoBidSumOrderByAggregateInput;
};
export type AutoBidScalarWhereWithAggregatesInput = {
    AND?: Prisma.AutoBidScalarWhereWithAggregatesInput | Prisma.AutoBidScalarWhereWithAggregatesInput[];
    OR?: Prisma.AutoBidScalarWhereWithAggregatesInput[];
    NOT?: Prisma.AutoBidScalarWhereWithAggregatesInput | Prisma.AutoBidScalarWhereWithAggregatesInput[];
    id?: Prisma.UuidWithAggregatesFilter<"AutoBid"> | string;
    lotId?: Prisma.IntWithAggregatesFilter<"AutoBid"> | number;
    userId?: Prisma.UuidWithAggregatesFilter<"AutoBid"> | string;
    maxAmount?: Prisma.IntWithAggregatesFilter<"AutoBid"> | number;
    isActive?: Prisma.BoolWithAggregatesFilter<"AutoBid"> | boolean;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"AutoBid"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"AutoBid"> | Date | string;
};
export type AutoBidCreateInput = {
    id?: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutAutoBidsInput;
    user: Prisma.UserCreateNestedOneWithoutAutoBidsInput;
};
export type AutoBidUncheckedCreateInput = {
    id?: string;
    lotId: number;
    userId: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutAutoBidsNestedInput;
    user?: Prisma.UserUpdateOneRequiredWithoutAutoBidsNestedInput;
};
export type AutoBidUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidCreateManyInput = {
    id?: string;
    lotId: number;
    userId: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidListRelationFilter = {
    every?: Prisma.AutoBidWhereInput;
    some?: Prisma.AutoBidWhereInput;
    none?: Prisma.AutoBidWhereInput;
};
export type AutoBidOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type AutoBidLotIdUserIdCompoundUniqueInput = {
    lotId: number;
    userId: string;
};
export type AutoBidCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    userId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type AutoBidAvgOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
};
export type AutoBidMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    userId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type AutoBidMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    userId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type AutoBidSumOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    maxAmount?: Prisma.SortOrder;
};
export type AutoBidCreateNestedManyWithoutUserInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput> | Prisma.AutoBidCreateWithoutUserInput[] | Prisma.AutoBidUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutUserInput | Prisma.AutoBidCreateOrConnectWithoutUserInput[];
    createMany?: Prisma.AutoBidCreateManyUserInputEnvelope;
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
};
export type AutoBidUncheckedCreateNestedManyWithoutUserInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput> | Prisma.AutoBidCreateWithoutUserInput[] | Prisma.AutoBidUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutUserInput | Prisma.AutoBidCreateOrConnectWithoutUserInput[];
    createMany?: Prisma.AutoBidCreateManyUserInputEnvelope;
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
};
export type AutoBidUpdateManyWithoutUserNestedInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput> | Prisma.AutoBidCreateWithoutUserInput[] | Prisma.AutoBidUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutUserInput | Prisma.AutoBidCreateOrConnectWithoutUserInput[];
    upsert?: Prisma.AutoBidUpsertWithWhereUniqueWithoutUserInput | Prisma.AutoBidUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: Prisma.AutoBidCreateManyUserInputEnvelope;
    set?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    disconnect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    delete?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    update?: Prisma.AutoBidUpdateWithWhereUniqueWithoutUserInput | Prisma.AutoBidUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?: Prisma.AutoBidUpdateManyWithWhereWithoutUserInput | Prisma.AutoBidUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
};
export type AutoBidUncheckedUpdateManyWithoutUserNestedInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput> | Prisma.AutoBidCreateWithoutUserInput[] | Prisma.AutoBidUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutUserInput | Prisma.AutoBidCreateOrConnectWithoutUserInput[];
    upsert?: Prisma.AutoBidUpsertWithWhereUniqueWithoutUserInput | Prisma.AutoBidUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: Prisma.AutoBidCreateManyUserInputEnvelope;
    set?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    disconnect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    delete?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    update?: Prisma.AutoBidUpdateWithWhereUniqueWithoutUserInput | Prisma.AutoBidUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?: Prisma.AutoBidUpdateManyWithWhereWithoutUserInput | Prisma.AutoBidUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
};
export type AutoBidCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput> | Prisma.AutoBidCreateWithoutLotInput[] | Prisma.AutoBidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutLotInput | Prisma.AutoBidCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.AutoBidCreateManyLotInputEnvelope;
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
};
export type AutoBidUncheckedCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput> | Prisma.AutoBidCreateWithoutLotInput[] | Prisma.AutoBidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutLotInput | Prisma.AutoBidCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.AutoBidCreateManyLotInputEnvelope;
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
};
export type AutoBidUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput> | Prisma.AutoBidCreateWithoutLotInput[] | Prisma.AutoBidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutLotInput | Prisma.AutoBidCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.AutoBidUpsertWithWhereUniqueWithoutLotInput | Prisma.AutoBidUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.AutoBidCreateManyLotInputEnvelope;
    set?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    disconnect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    delete?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    update?: Prisma.AutoBidUpdateWithWhereUniqueWithoutLotInput | Prisma.AutoBidUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.AutoBidUpdateManyWithWhereWithoutLotInput | Prisma.AutoBidUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
};
export type AutoBidUncheckedUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput> | Prisma.AutoBidCreateWithoutLotInput[] | Prisma.AutoBidUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.AutoBidCreateOrConnectWithoutLotInput | Prisma.AutoBidCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.AutoBidUpsertWithWhereUniqueWithoutLotInput | Prisma.AutoBidUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.AutoBidCreateManyLotInputEnvelope;
    set?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    disconnect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    delete?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    connect?: Prisma.AutoBidWhereUniqueInput | Prisma.AutoBidWhereUniqueInput[];
    update?: Prisma.AutoBidUpdateWithWhereUniqueWithoutLotInput | Prisma.AutoBidUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.AutoBidUpdateManyWithWhereWithoutLotInput | Prisma.AutoBidUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
};
export type AutoBidCreateWithoutUserInput = {
    id?: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutAutoBidsInput;
};
export type AutoBidUncheckedCreateWithoutUserInput = {
    id?: string;
    lotId: number;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidCreateOrConnectWithoutUserInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    create: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput>;
};
export type AutoBidCreateManyUserInputEnvelope = {
    data: Prisma.AutoBidCreateManyUserInput | Prisma.AutoBidCreateManyUserInput[];
    skipDuplicates?: boolean;
};
export type AutoBidUpsertWithWhereUniqueWithoutUserInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    update: Prisma.XOR<Prisma.AutoBidUpdateWithoutUserInput, Prisma.AutoBidUncheckedUpdateWithoutUserInput>;
    create: Prisma.XOR<Prisma.AutoBidCreateWithoutUserInput, Prisma.AutoBidUncheckedCreateWithoutUserInput>;
};
export type AutoBidUpdateWithWhereUniqueWithoutUserInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    data: Prisma.XOR<Prisma.AutoBidUpdateWithoutUserInput, Prisma.AutoBidUncheckedUpdateWithoutUserInput>;
};
export type AutoBidUpdateManyWithWhereWithoutUserInput = {
    where: Prisma.AutoBidScalarWhereInput;
    data: Prisma.XOR<Prisma.AutoBidUpdateManyMutationInput, Prisma.AutoBidUncheckedUpdateManyWithoutUserInput>;
};
export type AutoBidScalarWhereInput = {
    AND?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
    OR?: Prisma.AutoBidScalarWhereInput[];
    NOT?: Prisma.AutoBidScalarWhereInput | Prisma.AutoBidScalarWhereInput[];
    id?: Prisma.UuidFilter<"AutoBid"> | string;
    lotId?: Prisma.IntFilter<"AutoBid"> | number;
    userId?: Prisma.UuidFilter<"AutoBid"> | string;
    maxAmount?: Prisma.IntFilter<"AutoBid"> | number;
    isActive?: Prisma.BoolFilter<"AutoBid"> | boolean;
    createdAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"AutoBid"> | Date | string;
};
export type AutoBidCreateWithoutLotInput = {
    id?: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    user: Prisma.UserCreateNestedOneWithoutAutoBidsInput;
};
export type AutoBidUncheckedCreateWithoutLotInput = {
    id?: string;
    userId: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidCreateOrConnectWithoutLotInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    create: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput>;
};
export type AutoBidCreateManyLotInputEnvelope = {
    data: Prisma.AutoBidCreateManyLotInput | Prisma.AutoBidCreateManyLotInput[];
    skipDuplicates?: boolean;
};
export type AutoBidUpsertWithWhereUniqueWithoutLotInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    update: Prisma.XOR<Prisma.AutoBidUpdateWithoutLotInput, Prisma.AutoBidUncheckedUpdateWithoutLotInput>;
    create: Prisma.XOR<Prisma.AutoBidCreateWithoutLotInput, Prisma.AutoBidUncheckedCreateWithoutLotInput>;
};
export type AutoBidUpdateWithWhereUniqueWithoutLotInput = {
    where: Prisma.AutoBidWhereUniqueInput;
    data: Prisma.XOR<Prisma.AutoBidUpdateWithoutLotInput, Prisma.AutoBidUncheckedUpdateWithoutLotInput>;
};
export type AutoBidUpdateManyWithWhereWithoutLotInput = {
    where: Prisma.AutoBidScalarWhereInput;
    data: Prisma.XOR<Prisma.AutoBidUpdateManyMutationInput, Prisma.AutoBidUncheckedUpdateManyWithoutLotInput>;
};
export type AutoBidCreateManyUserInput = {
    id?: string;
    lotId: number;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidUpdateWithoutUserInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutAutoBidsNestedInput;
};
export type AutoBidUncheckedUpdateWithoutUserInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidUncheckedUpdateManyWithoutUserInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidCreateManyLotInput = {
    id?: string;
    userId: string;
    maxAmount: number;
    isActive?: boolean;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type AutoBidUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    user?: Prisma.UserUpdateOneRequiredWithoutAutoBidsNestedInput;
};
export type AutoBidUncheckedUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidUncheckedUpdateManyWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    maxAmount?: Prisma.IntFieldUpdateOperationsInput | number;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type AutoBidSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    userId?: boolean;
    maxAmount?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["autoBid"]>;
export type AutoBidSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    userId?: boolean;
    maxAmount?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["autoBid"]>;
export type AutoBidSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    userId?: boolean;
    maxAmount?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["autoBid"]>;
export type AutoBidSelectScalar = {
    id?: boolean;
    lotId?: boolean;
    userId?: boolean;
    maxAmount?: boolean;
    isActive?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type AutoBidOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "lotId" | "userId" | "maxAmount" | "isActive" | "createdAt" | "updatedAt", ExtArgs["result"]["autoBid"]>;
export type AutoBidInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type AutoBidIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type AutoBidIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $AutoBidPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "AutoBid";
    objects: {
        lot: Prisma.$LotPayload<ExtArgs>;
        user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        lotId: number;
        userId: string;
        maxAmount: number;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["autoBid"]>;
    composites: {};
};
export type AutoBidGetPayload<S extends boolean | null | undefined | AutoBidDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$AutoBidPayload, S>;
export type AutoBidCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<AutoBidFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: AutoBidCountAggregateInputType | true;
};
export interface AutoBidDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['AutoBid'];
        meta: {
            name: 'AutoBid';
        };
    };
    findUnique<T extends AutoBidFindUniqueArgs>(args: Prisma.SelectSubset<T, AutoBidFindUniqueArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends AutoBidFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, AutoBidFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends AutoBidFindFirstArgs>(args?: Prisma.SelectSubset<T, AutoBidFindFirstArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends AutoBidFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, AutoBidFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends AutoBidFindManyArgs>(args?: Prisma.SelectSubset<T, AutoBidFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends AutoBidCreateArgs>(args: Prisma.SelectSubset<T, AutoBidCreateArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends AutoBidCreateManyArgs>(args?: Prisma.SelectSubset<T, AutoBidCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends AutoBidCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, AutoBidCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends AutoBidDeleteArgs>(args: Prisma.SelectSubset<T, AutoBidDeleteArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends AutoBidUpdateArgs>(args: Prisma.SelectSubset<T, AutoBidUpdateArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends AutoBidDeleteManyArgs>(args?: Prisma.SelectSubset<T, AutoBidDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends AutoBidUpdateManyArgs>(args: Prisma.SelectSubset<T, AutoBidUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends AutoBidUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, AutoBidUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends AutoBidUpsertArgs>(args: Prisma.SelectSubset<T, AutoBidUpsertArgs<ExtArgs>>): Prisma.Prisma__AutoBidClient<runtime.Types.Result.GetResult<Prisma.$AutoBidPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends AutoBidCountArgs>(args?: Prisma.Subset<T, AutoBidCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], AutoBidCountAggregateOutputType> : number>;
    aggregate<T extends AutoBidAggregateArgs>(args: Prisma.Subset<T, AutoBidAggregateArgs>): Prisma.PrismaPromise<GetAutoBidAggregateType<T>>;
    groupBy<T extends AutoBidGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: AutoBidGroupByArgs['orderBy'];
    } : {
        orderBy?: AutoBidGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, AutoBidGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAutoBidGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: AutoBidFieldRefs;
}
export interface Prisma__AutoBidClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    lot<T extends Prisma.LotDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LotDefaultArgs<ExtArgs>>): Prisma.Prisma__LotClient<runtime.Types.Result.GetResult<Prisma.$LotPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    user<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface AutoBidFieldRefs {
    readonly id: Prisma.FieldRef<"AutoBid", 'String'>;
    readonly lotId: Prisma.FieldRef<"AutoBid", 'Int'>;
    readonly userId: Prisma.FieldRef<"AutoBid", 'String'>;
    readonly maxAmount: Prisma.FieldRef<"AutoBid", 'Int'>;
    readonly isActive: Prisma.FieldRef<"AutoBid", 'Boolean'>;
    readonly createdAt: Prisma.FieldRef<"AutoBid", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"AutoBid", 'DateTime'>;
}
export type AutoBidFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where: Prisma.AutoBidWhereUniqueInput;
};
export type AutoBidFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where: Prisma.AutoBidWhereUniqueInput;
};
export type AutoBidFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where?: Prisma.AutoBidWhereInput;
    orderBy?: Prisma.AutoBidOrderByWithRelationInput | Prisma.AutoBidOrderByWithRelationInput[];
    cursor?: Prisma.AutoBidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AutoBidScalarFieldEnum | Prisma.AutoBidScalarFieldEnum[];
};
export type AutoBidFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where?: Prisma.AutoBidWhereInput;
    orderBy?: Prisma.AutoBidOrderByWithRelationInput | Prisma.AutoBidOrderByWithRelationInput[];
    cursor?: Prisma.AutoBidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AutoBidScalarFieldEnum | Prisma.AutoBidScalarFieldEnum[];
};
export type AutoBidFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where?: Prisma.AutoBidWhereInput;
    orderBy?: Prisma.AutoBidOrderByWithRelationInput | Prisma.AutoBidOrderByWithRelationInput[];
    cursor?: Prisma.AutoBidWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AutoBidScalarFieldEnum | Prisma.AutoBidScalarFieldEnum[];
};
export type AutoBidCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AutoBidCreateInput, Prisma.AutoBidUncheckedCreateInput>;
};
export type AutoBidCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.AutoBidCreateManyInput | Prisma.AutoBidCreateManyInput[];
    skipDuplicates?: boolean;
};
export type AutoBidCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    data: Prisma.AutoBidCreateManyInput | Prisma.AutoBidCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.AutoBidIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type AutoBidUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AutoBidUpdateInput, Prisma.AutoBidUncheckedUpdateInput>;
    where: Prisma.AutoBidWhereUniqueInput;
};
export type AutoBidUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.AutoBidUpdateManyMutationInput, Prisma.AutoBidUncheckedUpdateManyInput>;
    where?: Prisma.AutoBidWhereInput;
    limit?: number;
};
export type AutoBidUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AutoBidUpdateManyMutationInput, Prisma.AutoBidUncheckedUpdateManyInput>;
    where?: Prisma.AutoBidWhereInput;
    limit?: number;
    include?: Prisma.AutoBidIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type AutoBidUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where: Prisma.AutoBidWhereUniqueInput;
    create: Prisma.XOR<Prisma.AutoBidCreateInput, Prisma.AutoBidUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.AutoBidUpdateInput, Prisma.AutoBidUncheckedUpdateInput>;
};
export type AutoBidDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
    where: Prisma.AutoBidWhereUniqueInput;
};
export type AutoBidDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AutoBidWhereInput;
    limit?: number;
};
export type AutoBidDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AutoBidSelect<ExtArgs> | null;
    omit?: Prisma.AutoBidOmit<ExtArgs> | null;
    include?: Prisma.AutoBidInclude<ExtArgs> | null;
};
