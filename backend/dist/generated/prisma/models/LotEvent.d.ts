import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type LotEventModel = runtime.Types.Result.DefaultSelection<Prisma.$LotEventPayload>;
export type AggregateLotEvent = {
    _count: LotEventCountAggregateOutputType | null;
    _avg: LotEventAvgAggregateOutputType | null;
    _sum: LotEventSumAggregateOutputType | null;
    _min: LotEventMinAggregateOutputType | null;
    _max: LotEventMaxAggregateOutputType | null;
};
export type LotEventAvgAggregateOutputType = {
    id: number | null;
    lotId: number | null;
};
export type LotEventSumAggregateOutputType = {
    id: number | null;
    lotId: number | null;
};
export type LotEventMinAggregateOutputType = {
    id: number | null;
    lotId: number | null;
    type: string | null;
    createdAt: Date | null;
};
export type LotEventMaxAggregateOutputType = {
    id: number | null;
    lotId: number | null;
    type: string | null;
    createdAt: Date | null;
};
export type LotEventCountAggregateOutputType = {
    id: number;
    lotId: number;
    type: number;
    payload: number;
    createdAt: number;
    _all: number;
};
export type LotEventAvgAggregateInputType = {
    id?: true;
    lotId?: true;
};
export type LotEventSumAggregateInputType = {
    id?: true;
    lotId?: true;
};
export type LotEventMinAggregateInputType = {
    id?: true;
    lotId?: true;
    type?: true;
    createdAt?: true;
};
export type LotEventMaxAggregateInputType = {
    id?: true;
    lotId?: true;
    type?: true;
    createdAt?: true;
};
export type LotEventCountAggregateInputType = {
    id?: true;
    lotId?: true;
    type?: true;
    payload?: true;
    createdAt?: true;
    _all?: true;
};
export type LotEventAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotEventWhereInput;
    orderBy?: Prisma.LotEventOrderByWithRelationInput | Prisma.LotEventOrderByWithRelationInput[];
    cursor?: Prisma.LotEventWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | LotEventCountAggregateInputType;
    _avg?: LotEventAvgAggregateInputType;
    _sum?: LotEventSumAggregateInputType;
    _min?: LotEventMinAggregateInputType;
    _max?: LotEventMaxAggregateInputType;
};
export type GetLotEventAggregateType<T extends LotEventAggregateArgs> = {
    [P in keyof T & keyof AggregateLotEvent]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateLotEvent[P]> : Prisma.GetScalarType<T[P], AggregateLotEvent[P]>;
};
export type LotEventGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotEventWhereInput;
    orderBy?: Prisma.LotEventOrderByWithAggregationInput | Prisma.LotEventOrderByWithAggregationInput[];
    by: Prisma.LotEventScalarFieldEnum[] | Prisma.LotEventScalarFieldEnum;
    having?: Prisma.LotEventScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: LotEventCountAggregateInputType | true;
    _avg?: LotEventAvgAggregateInputType;
    _sum?: LotEventSumAggregateInputType;
    _min?: LotEventMinAggregateInputType;
    _max?: LotEventMaxAggregateInputType;
};
export type LotEventGroupByOutputType = {
    id: number;
    lotId: number;
    type: string;
    payload: runtime.JsonValue;
    createdAt: Date;
    _count: LotEventCountAggregateOutputType | null;
    _avg: LotEventAvgAggregateOutputType | null;
    _sum: LotEventSumAggregateOutputType | null;
    _min: LotEventMinAggregateOutputType | null;
    _max: LotEventMaxAggregateOutputType | null;
};
export type GetLotEventGroupByPayload<T extends LotEventGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<LotEventGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof LotEventGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], LotEventGroupByOutputType[P]> : Prisma.GetScalarType<T[P], LotEventGroupByOutputType[P]>;
}>>;
export type LotEventWhereInput = {
    AND?: Prisma.LotEventWhereInput | Prisma.LotEventWhereInput[];
    OR?: Prisma.LotEventWhereInput[];
    NOT?: Prisma.LotEventWhereInput | Prisma.LotEventWhereInput[];
    id?: Prisma.IntFilter<"LotEvent"> | number;
    lotId?: Prisma.IntFilter<"LotEvent"> | number;
    type?: Prisma.StringFilter<"LotEvent"> | string;
    payload?: Prisma.JsonFilter<"LotEvent">;
    createdAt?: Prisma.DateTimeFilter<"LotEvent"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
};
export type LotEventOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    payload?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    lot?: Prisma.LotOrderByWithRelationInput;
};
export type LotEventWhereUniqueInput = Prisma.AtLeast<{
    id?: number;
    AND?: Prisma.LotEventWhereInput | Prisma.LotEventWhereInput[];
    OR?: Prisma.LotEventWhereInput[];
    NOT?: Prisma.LotEventWhereInput | Prisma.LotEventWhereInput[];
    lotId?: Prisma.IntFilter<"LotEvent"> | number;
    type?: Prisma.StringFilter<"LotEvent"> | string;
    payload?: Prisma.JsonFilter<"LotEvent">;
    createdAt?: Prisma.DateTimeFilter<"LotEvent"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
}, "id">;
export type LotEventOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    payload?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.LotEventCountOrderByAggregateInput;
    _avg?: Prisma.LotEventAvgOrderByAggregateInput;
    _max?: Prisma.LotEventMaxOrderByAggregateInput;
    _min?: Prisma.LotEventMinOrderByAggregateInput;
    _sum?: Prisma.LotEventSumOrderByAggregateInput;
};
export type LotEventScalarWhereWithAggregatesInput = {
    AND?: Prisma.LotEventScalarWhereWithAggregatesInput | Prisma.LotEventScalarWhereWithAggregatesInput[];
    OR?: Prisma.LotEventScalarWhereWithAggregatesInput[];
    NOT?: Prisma.LotEventScalarWhereWithAggregatesInput | Prisma.LotEventScalarWhereWithAggregatesInput[];
    id?: Prisma.IntWithAggregatesFilter<"LotEvent"> | number;
    lotId?: Prisma.IntWithAggregatesFilter<"LotEvent"> | number;
    type?: Prisma.StringWithAggregatesFilter<"LotEvent"> | string;
    payload?: Prisma.JsonWithAggregatesFilter<"LotEvent">;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"LotEvent"> | Date | string;
};
export type LotEventCreateInput = {
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutEventsInput;
};
export type LotEventUncheckedCreateInput = {
    id?: number;
    lotId: number;
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type LotEventUpdateInput = {
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutEventsNestedInput;
};
export type LotEventUncheckedUpdateInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventCreateManyInput = {
    id?: number;
    lotId: number;
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type LotEventUpdateManyMutationInput = {
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventUncheckedUpdateManyInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventListRelationFilter = {
    every?: Prisma.LotEventWhereInput;
    some?: Prisma.LotEventWhereInput;
    none?: Prisma.LotEventWhereInput;
};
export type LotEventOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type LotEventCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    payload?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotEventAvgOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
};
export type LotEventMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotEventMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotEventSumOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
};
export type LotEventCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput> | Prisma.LotEventCreateWithoutLotInput[] | Prisma.LotEventUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotEventCreateOrConnectWithoutLotInput | Prisma.LotEventCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.LotEventCreateManyLotInputEnvelope;
    connect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
};
export type LotEventUncheckedCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput> | Prisma.LotEventCreateWithoutLotInput[] | Prisma.LotEventUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotEventCreateOrConnectWithoutLotInput | Prisma.LotEventCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.LotEventCreateManyLotInputEnvelope;
    connect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
};
export type LotEventUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput> | Prisma.LotEventCreateWithoutLotInput[] | Prisma.LotEventUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotEventCreateOrConnectWithoutLotInput | Prisma.LotEventCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.LotEventUpsertWithWhereUniqueWithoutLotInput | Prisma.LotEventUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.LotEventCreateManyLotInputEnvelope;
    set?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    disconnect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    delete?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    connect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    update?: Prisma.LotEventUpdateWithWhereUniqueWithoutLotInput | Prisma.LotEventUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.LotEventUpdateManyWithWhereWithoutLotInput | Prisma.LotEventUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.LotEventScalarWhereInput | Prisma.LotEventScalarWhereInput[];
};
export type LotEventUncheckedUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput> | Prisma.LotEventCreateWithoutLotInput[] | Prisma.LotEventUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotEventCreateOrConnectWithoutLotInput | Prisma.LotEventCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.LotEventUpsertWithWhereUniqueWithoutLotInput | Prisma.LotEventUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.LotEventCreateManyLotInputEnvelope;
    set?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    disconnect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    delete?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    connect?: Prisma.LotEventWhereUniqueInput | Prisma.LotEventWhereUniqueInput[];
    update?: Prisma.LotEventUpdateWithWhereUniqueWithoutLotInput | Prisma.LotEventUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.LotEventUpdateManyWithWhereWithoutLotInput | Prisma.LotEventUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.LotEventScalarWhereInput | Prisma.LotEventScalarWhereInput[];
};
export type LotEventCreateWithoutLotInput = {
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type LotEventUncheckedCreateWithoutLotInput = {
    id?: number;
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type LotEventCreateOrConnectWithoutLotInput = {
    where: Prisma.LotEventWhereUniqueInput;
    create: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput>;
};
export type LotEventCreateManyLotInputEnvelope = {
    data: Prisma.LotEventCreateManyLotInput | Prisma.LotEventCreateManyLotInput[];
    skipDuplicates?: boolean;
};
export type LotEventUpsertWithWhereUniqueWithoutLotInput = {
    where: Prisma.LotEventWhereUniqueInput;
    update: Prisma.XOR<Prisma.LotEventUpdateWithoutLotInput, Prisma.LotEventUncheckedUpdateWithoutLotInput>;
    create: Prisma.XOR<Prisma.LotEventCreateWithoutLotInput, Prisma.LotEventUncheckedCreateWithoutLotInput>;
};
export type LotEventUpdateWithWhereUniqueWithoutLotInput = {
    where: Prisma.LotEventWhereUniqueInput;
    data: Prisma.XOR<Prisma.LotEventUpdateWithoutLotInput, Prisma.LotEventUncheckedUpdateWithoutLotInput>;
};
export type LotEventUpdateManyWithWhereWithoutLotInput = {
    where: Prisma.LotEventScalarWhereInput;
    data: Prisma.XOR<Prisma.LotEventUpdateManyMutationInput, Prisma.LotEventUncheckedUpdateManyWithoutLotInput>;
};
export type LotEventScalarWhereInput = {
    AND?: Prisma.LotEventScalarWhereInput | Prisma.LotEventScalarWhereInput[];
    OR?: Prisma.LotEventScalarWhereInput[];
    NOT?: Prisma.LotEventScalarWhereInput | Prisma.LotEventScalarWhereInput[];
    id?: Prisma.IntFilter<"LotEvent"> | number;
    lotId?: Prisma.IntFilter<"LotEvent"> | number;
    type?: Prisma.StringFilter<"LotEvent"> | string;
    payload?: Prisma.JsonFilter<"LotEvent">;
    createdAt?: Prisma.DateTimeFilter<"LotEvent"> | Date | string;
};
export type LotEventCreateManyLotInput = {
    id?: number;
    type: string;
    payload: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type LotEventUpdateWithoutLotInput = {
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventUncheckedUpdateWithoutLotInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventUncheckedUpdateManyWithoutLotInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    type?: Prisma.StringFieldUpdateOperationsInput | string;
    payload?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotEventSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    type?: boolean;
    payload?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotEvent"]>;
export type LotEventSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    type?: boolean;
    payload?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotEvent"]>;
export type LotEventSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    type?: boolean;
    payload?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotEvent"]>;
export type LotEventSelectScalar = {
    id?: boolean;
    lotId?: boolean;
    type?: boolean;
    payload?: boolean;
    createdAt?: boolean;
};
export type LotEventOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "lotId" | "type" | "payload" | "createdAt", ExtArgs["result"]["lotEvent"]>;
export type LotEventInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type LotEventIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type LotEventIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type $LotEventPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "LotEvent";
    objects: {
        lot: Prisma.$LotPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: number;
        lotId: number;
        type: string;
        payload: runtime.JsonValue;
        createdAt: Date;
    }, ExtArgs["result"]["lotEvent"]>;
    composites: {};
};
export type LotEventGetPayload<S extends boolean | null | undefined | LotEventDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$LotEventPayload, S>;
export type LotEventCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<LotEventFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: LotEventCountAggregateInputType | true;
};
export interface LotEventDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['LotEvent'];
        meta: {
            name: 'LotEvent';
        };
    };
    findUnique<T extends LotEventFindUniqueArgs>(args: Prisma.SelectSubset<T, LotEventFindUniqueArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends LotEventFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, LotEventFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends LotEventFindFirstArgs>(args?: Prisma.SelectSubset<T, LotEventFindFirstArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends LotEventFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, LotEventFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends LotEventFindManyArgs>(args?: Prisma.SelectSubset<T, LotEventFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends LotEventCreateArgs>(args: Prisma.SelectSubset<T, LotEventCreateArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends LotEventCreateManyArgs>(args?: Prisma.SelectSubset<T, LotEventCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends LotEventCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, LotEventCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends LotEventDeleteArgs>(args: Prisma.SelectSubset<T, LotEventDeleteArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends LotEventUpdateArgs>(args: Prisma.SelectSubset<T, LotEventUpdateArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends LotEventDeleteManyArgs>(args?: Prisma.SelectSubset<T, LotEventDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends LotEventUpdateManyArgs>(args: Prisma.SelectSubset<T, LotEventUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends LotEventUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, LotEventUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends LotEventUpsertArgs>(args: Prisma.SelectSubset<T, LotEventUpsertArgs<ExtArgs>>): Prisma.Prisma__LotEventClient<runtime.Types.Result.GetResult<Prisma.$LotEventPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends LotEventCountArgs>(args?: Prisma.Subset<T, LotEventCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], LotEventCountAggregateOutputType> : number>;
    aggregate<T extends LotEventAggregateArgs>(args: Prisma.Subset<T, LotEventAggregateArgs>): Prisma.PrismaPromise<GetLotEventAggregateType<T>>;
    groupBy<T extends LotEventGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: LotEventGroupByArgs['orderBy'];
    } : {
        orderBy?: LotEventGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, LotEventGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLotEventGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: LotEventFieldRefs;
}
export interface Prisma__LotEventClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    lot<T extends Prisma.LotDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LotDefaultArgs<ExtArgs>>): Prisma.Prisma__LotClient<runtime.Types.Result.GetResult<Prisma.$LotPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface LotEventFieldRefs {
    readonly id: Prisma.FieldRef<"LotEvent", 'Int'>;
    readonly lotId: Prisma.FieldRef<"LotEvent", 'Int'>;
    readonly type: Prisma.FieldRef<"LotEvent", 'String'>;
    readonly payload: Prisma.FieldRef<"LotEvent", 'Json'>;
    readonly createdAt: Prisma.FieldRef<"LotEvent", 'DateTime'>;
}
export type LotEventFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where: Prisma.LotEventWhereUniqueInput;
};
export type LotEventFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where: Prisma.LotEventWhereUniqueInput;
};
export type LotEventFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where?: Prisma.LotEventWhereInput;
    orderBy?: Prisma.LotEventOrderByWithRelationInput | Prisma.LotEventOrderByWithRelationInput[];
    cursor?: Prisma.LotEventWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotEventScalarFieldEnum | Prisma.LotEventScalarFieldEnum[];
};
export type LotEventFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where?: Prisma.LotEventWhereInput;
    orderBy?: Prisma.LotEventOrderByWithRelationInput | Prisma.LotEventOrderByWithRelationInput[];
    cursor?: Prisma.LotEventWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotEventScalarFieldEnum | Prisma.LotEventScalarFieldEnum[];
};
export type LotEventFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where?: Prisma.LotEventWhereInput;
    orderBy?: Prisma.LotEventOrderByWithRelationInput | Prisma.LotEventOrderByWithRelationInput[];
    cursor?: Prisma.LotEventWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotEventScalarFieldEnum | Prisma.LotEventScalarFieldEnum[];
};
export type LotEventCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotEventCreateInput, Prisma.LotEventUncheckedCreateInput>;
};
export type LotEventCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.LotEventCreateManyInput | Prisma.LotEventCreateManyInput[];
    skipDuplicates?: boolean;
};
export type LotEventCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    data: Prisma.LotEventCreateManyInput | Prisma.LotEventCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.LotEventIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type LotEventUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotEventUpdateInput, Prisma.LotEventUncheckedUpdateInput>;
    where: Prisma.LotEventWhereUniqueInput;
};
export type LotEventUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.LotEventUpdateManyMutationInput, Prisma.LotEventUncheckedUpdateManyInput>;
    where?: Prisma.LotEventWhereInput;
    limit?: number;
};
export type LotEventUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotEventUpdateManyMutationInput, Prisma.LotEventUncheckedUpdateManyInput>;
    where?: Prisma.LotEventWhereInput;
    limit?: number;
    include?: Prisma.LotEventIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type LotEventUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where: Prisma.LotEventWhereUniqueInput;
    create: Prisma.XOR<Prisma.LotEventCreateInput, Prisma.LotEventUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.LotEventUpdateInput, Prisma.LotEventUncheckedUpdateInput>;
};
export type LotEventDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
    where: Prisma.LotEventWhereUniqueInput;
};
export type LotEventDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotEventWhereInput;
    limit?: number;
};
export type LotEventDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotEventSelect<ExtArgs> | null;
    omit?: Prisma.LotEventOmit<ExtArgs> | null;
    include?: Prisma.LotEventInclude<ExtArgs> | null;
};
