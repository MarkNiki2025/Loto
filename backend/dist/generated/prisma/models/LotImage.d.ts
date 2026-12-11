import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type LotImageModel = runtime.Types.Result.DefaultSelection<Prisma.$LotImagePayload>;
export type AggregateLotImage = {
    _count: LotImageCountAggregateOutputType | null;
    _avg: LotImageAvgAggregateOutputType | null;
    _sum: LotImageSumAggregateOutputType | null;
    _min: LotImageMinAggregateOutputType | null;
    _max: LotImageMaxAggregateOutputType | null;
};
export type LotImageAvgAggregateOutputType = {
    lotId: number | null;
    position: number | null;
    size: number | null;
};
export type LotImageSumAggregateOutputType = {
    lotId: number | null;
    position: number | null;
    size: number | null;
};
export type LotImageMinAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    position: number | null;
    path: string | null;
    thumbPath: string | null;
    mimeType: string | null;
    size: number | null;
    createdAt: Date | null;
};
export type LotImageMaxAggregateOutputType = {
    id: string | null;
    lotId: number | null;
    position: number | null;
    path: string | null;
    thumbPath: string | null;
    mimeType: string | null;
    size: number | null;
    createdAt: Date | null;
};
export type LotImageCountAggregateOutputType = {
    id: number;
    lotId: number;
    position: number;
    path: number;
    thumbPath: number;
    mimeType: number;
    size: number;
    createdAt: number;
    _all: number;
};
export type LotImageAvgAggregateInputType = {
    lotId?: true;
    position?: true;
    size?: true;
};
export type LotImageSumAggregateInputType = {
    lotId?: true;
    position?: true;
    size?: true;
};
export type LotImageMinAggregateInputType = {
    id?: true;
    lotId?: true;
    position?: true;
    path?: true;
    thumbPath?: true;
    mimeType?: true;
    size?: true;
    createdAt?: true;
};
export type LotImageMaxAggregateInputType = {
    id?: true;
    lotId?: true;
    position?: true;
    path?: true;
    thumbPath?: true;
    mimeType?: true;
    size?: true;
    createdAt?: true;
};
export type LotImageCountAggregateInputType = {
    id?: true;
    lotId?: true;
    position?: true;
    path?: true;
    thumbPath?: true;
    mimeType?: true;
    size?: true;
    createdAt?: true;
    _all?: true;
};
export type LotImageAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotImageWhereInput;
    orderBy?: Prisma.LotImageOrderByWithRelationInput | Prisma.LotImageOrderByWithRelationInput[];
    cursor?: Prisma.LotImageWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | LotImageCountAggregateInputType;
    _avg?: LotImageAvgAggregateInputType;
    _sum?: LotImageSumAggregateInputType;
    _min?: LotImageMinAggregateInputType;
    _max?: LotImageMaxAggregateInputType;
};
export type GetLotImageAggregateType<T extends LotImageAggregateArgs> = {
    [P in keyof T & keyof AggregateLotImage]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateLotImage[P]> : Prisma.GetScalarType<T[P], AggregateLotImage[P]>;
};
export type LotImageGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotImageWhereInput;
    orderBy?: Prisma.LotImageOrderByWithAggregationInput | Prisma.LotImageOrderByWithAggregationInput[];
    by: Prisma.LotImageScalarFieldEnum[] | Prisma.LotImageScalarFieldEnum;
    having?: Prisma.LotImageScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: LotImageCountAggregateInputType | true;
    _avg?: LotImageAvgAggregateInputType;
    _sum?: LotImageSumAggregateInputType;
    _min?: LotImageMinAggregateInputType;
    _max?: LotImageMaxAggregateInputType;
};
export type LotImageGroupByOutputType = {
    id: string;
    lotId: number;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt: Date;
    _count: LotImageCountAggregateOutputType | null;
    _avg: LotImageAvgAggregateOutputType | null;
    _sum: LotImageSumAggregateOutputType | null;
    _min: LotImageMinAggregateOutputType | null;
    _max: LotImageMaxAggregateOutputType | null;
};
export type GetLotImageGroupByPayload<T extends LotImageGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<LotImageGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof LotImageGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], LotImageGroupByOutputType[P]> : Prisma.GetScalarType<T[P], LotImageGroupByOutputType[P]>;
}>>;
export type LotImageWhereInput = {
    AND?: Prisma.LotImageWhereInput | Prisma.LotImageWhereInput[];
    OR?: Prisma.LotImageWhereInput[];
    NOT?: Prisma.LotImageWhereInput | Prisma.LotImageWhereInput[];
    id?: Prisma.UuidFilter<"LotImage"> | string;
    lotId?: Prisma.IntFilter<"LotImage"> | number;
    position?: Prisma.IntFilter<"LotImage"> | number;
    path?: Prisma.StringFilter<"LotImage"> | string;
    thumbPath?: Prisma.StringFilter<"LotImage"> | string;
    mimeType?: Prisma.StringFilter<"LotImage"> | string;
    size?: Prisma.IntFilter<"LotImage"> | number;
    createdAt?: Prisma.DateTimeFilter<"LotImage"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
};
export type LotImageOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    path?: Prisma.SortOrder;
    thumbPath?: Prisma.SortOrder;
    mimeType?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    lot?: Prisma.LotOrderByWithRelationInput;
};
export type LotImageWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.LotImageWhereInput | Prisma.LotImageWhereInput[];
    OR?: Prisma.LotImageWhereInput[];
    NOT?: Prisma.LotImageWhereInput | Prisma.LotImageWhereInput[];
    lotId?: Prisma.IntFilter<"LotImage"> | number;
    position?: Prisma.IntFilter<"LotImage"> | number;
    path?: Prisma.StringFilter<"LotImage"> | string;
    thumbPath?: Prisma.StringFilter<"LotImage"> | string;
    mimeType?: Prisma.StringFilter<"LotImage"> | string;
    size?: Prisma.IntFilter<"LotImage"> | number;
    createdAt?: Prisma.DateTimeFilter<"LotImage"> | Date | string;
    lot?: Prisma.XOR<Prisma.LotScalarRelationFilter, Prisma.LotWhereInput>;
}, "id">;
export type LotImageOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    path?: Prisma.SortOrder;
    thumbPath?: Prisma.SortOrder;
    mimeType?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.LotImageCountOrderByAggregateInput;
    _avg?: Prisma.LotImageAvgOrderByAggregateInput;
    _max?: Prisma.LotImageMaxOrderByAggregateInput;
    _min?: Prisma.LotImageMinOrderByAggregateInput;
    _sum?: Prisma.LotImageSumOrderByAggregateInput;
};
export type LotImageScalarWhereWithAggregatesInput = {
    AND?: Prisma.LotImageScalarWhereWithAggregatesInput | Prisma.LotImageScalarWhereWithAggregatesInput[];
    OR?: Prisma.LotImageScalarWhereWithAggregatesInput[];
    NOT?: Prisma.LotImageScalarWhereWithAggregatesInput | Prisma.LotImageScalarWhereWithAggregatesInput[];
    id?: Prisma.UuidWithAggregatesFilter<"LotImage"> | string;
    lotId?: Prisma.IntWithAggregatesFilter<"LotImage"> | number;
    position?: Prisma.IntWithAggregatesFilter<"LotImage"> | number;
    path?: Prisma.StringWithAggregatesFilter<"LotImage"> | string;
    thumbPath?: Prisma.StringWithAggregatesFilter<"LotImage"> | string;
    mimeType?: Prisma.StringWithAggregatesFilter<"LotImage"> | string;
    size?: Prisma.IntWithAggregatesFilter<"LotImage"> | number;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"LotImage"> | Date | string;
};
export type LotImageCreateInput = {
    id?: string;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
    lot: Prisma.LotCreateNestedOneWithoutImagesInput;
};
export type LotImageUncheckedCreateInput = {
    id?: string;
    lotId: number;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
};
export type LotImageUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    lot?: Prisma.LotUpdateOneRequiredWithoutImagesNestedInput;
};
export type LotImageUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageCreateManyInput = {
    id?: string;
    lotId: number;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
};
export type LotImageUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    lotId?: Prisma.IntFieldUpdateOperationsInput | number;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageListRelationFilter = {
    every?: Prisma.LotImageWhereInput;
    some?: Prisma.LotImageWhereInput;
    none?: Prisma.LotImageWhereInput;
};
export type LotImageOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type LotImageCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    path?: Prisma.SortOrder;
    thumbPath?: Prisma.SortOrder;
    mimeType?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotImageAvgOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
};
export type LotImageMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    path?: Prisma.SortOrder;
    thumbPath?: Prisma.SortOrder;
    mimeType?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotImageMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    path?: Prisma.SortOrder;
    thumbPath?: Prisma.SortOrder;
    mimeType?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type LotImageSumOrderByAggregateInput = {
    lotId?: Prisma.SortOrder;
    position?: Prisma.SortOrder;
    size?: Prisma.SortOrder;
};
export type LotImageCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput> | Prisma.LotImageCreateWithoutLotInput[] | Prisma.LotImageUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotImageCreateOrConnectWithoutLotInput | Prisma.LotImageCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.LotImageCreateManyLotInputEnvelope;
    connect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
};
export type LotImageUncheckedCreateNestedManyWithoutLotInput = {
    create?: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput> | Prisma.LotImageCreateWithoutLotInput[] | Prisma.LotImageUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotImageCreateOrConnectWithoutLotInput | Prisma.LotImageCreateOrConnectWithoutLotInput[];
    createMany?: Prisma.LotImageCreateManyLotInputEnvelope;
    connect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
};
export type LotImageUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput> | Prisma.LotImageCreateWithoutLotInput[] | Prisma.LotImageUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotImageCreateOrConnectWithoutLotInput | Prisma.LotImageCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.LotImageUpsertWithWhereUniqueWithoutLotInput | Prisma.LotImageUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.LotImageCreateManyLotInputEnvelope;
    set?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    disconnect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    delete?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    connect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    update?: Prisma.LotImageUpdateWithWhereUniqueWithoutLotInput | Prisma.LotImageUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.LotImageUpdateManyWithWhereWithoutLotInput | Prisma.LotImageUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.LotImageScalarWhereInput | Prisma.LotImageScalarWhereInput[];
};
export type LotImageUncheckedUpdateManyWithoutLotNestedInput = {
    create?: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput> | Prisma.LotImageCreateWithoutLotInput[] | Prisma.LotImageUncheckedCreateWithoutLotInput[];
    connectOrCreate?: Prisma.LotImageCreateOrConnectWithoutLotInput | Prisma.LotImageCreateOrConnectWithoutLotInput[];
    upsert?: Prisma.LotImageUpsertWithWhereUniqueWithoutLotInput | Prisma.LotImageUpsertWithWhereUniqueWithoutLotInput[];
    createMany?: Prisma.LotImageCreateManyLotInputEnvelope;
    set?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    disconnect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    delete?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    connect?: Prisma.LotImageWhereUniqueInput | Prisma.LotImageWhereUniqueInput[];
    update?: Prisma.LotImageUpdateWithWhereUniqueWithoutLotInput | Prisma.LotImageUpdateWithWhereUniqueWithoutLotInput[];
    updateMany?: Prisma.LotImageUpdateManyWithWhereWithoutLotInput | Prisma.LotImageUpdateManyWithWhereWithoutLotInput[];
    deleteMany?: Prisma.LotImageScalarWhereInput | Prisma.LotImageScalarWhereInput[];
};
export type LotImageCreateWithoutLotInput = {
    id?: string;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
};
export type LotImageUncheckedCreateWithoutLotInput = {
    id?: string;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
};
export type LotImageCreateOrConnectWithoutLotInput = {
    where: Prisma.LotImageWhereUniqueInput;
    create: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput>;
};
export type LotImageCreateManyLotInputEnvelope = {
    data: Prisma.LotImageCreateManyLotInput | Prisma.LotImageCreateManyLotInput[];
    skipDuplicates?: boolean;
};
export type LotImageUpsertWithWhereUniqueWithoutLotInput = {
    where: Prisma.LotImageWhereUniqueInput;
    update: Prisma.XOR<Prisma.LotImageUpdateWithoutLotInput, Prisma.LotImageUncheckedUpdateWithoutLotInput>;
    create: Prisma.XOR<Prisma.LotImageCreateWithoutLotInput, Prisma.LotImageUncheckedCreateWithoutLotInput>;
};
export type LotImageUpdateWithWhereUniqueWithoutLotInput = {
    where: Prisma.LotImageWhereUniqueInput;
    data: Prisma.XOR<Prisma.LotImageUpdateWithoutLotInput, Prisma.LotImageUncheckedUpdateWithoutLotInput>;
};
export type LotImageUpdateManyWithWhereWithoutLotInput = {
    where: Prisma.LotImageScalarWhereInput;
    data: Prisma.XOR<Prisma.LotImageUpdateManyMutationInput, Prisma.LotImageUncheckedUpdateManyWithoutLotInput>;
};
export type LotImageScalarWhereInput = {
    AND?: Prisma.LotImageScalarWhereInput | Prisma.LotImageScalarWhereInput[];
    OR?: Prisma.LotImageScalarWhereInput[];
    NOT?: Prisma.LotImageScalarWhereInput | Prisma.LotImageScalarWhereInput[];
    id?: Prisma.UuidFilter<"LotImage"> | string;
    lotId?: Prisma.IntFilter<"LotImage"> | number;
    position?: Prisma.IntFilter<"LotImage"> | number;
    path?: Prisma.StringFilter<"LotImage"> | string;
    thumbPath?: Prisma.StringFilter<"LotImage"> | string;
    mimeType?: Prisma.StringFilter<"LotImage"> | string;
    size?: Prisma.IntFilter<"LotImage"> | number;
    createdAt?: Prisma.DateTimeFilter<"LotImage"> | Date | string;
};
export type LotImageCreateManyLotInput = {
    id?: string;
    position: number;
    path: string;
    thumbPath: string;
    mimeType: string;
    size: number;
    createdAt?: Date | string;
};
export type LotImageUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageUncheckedUpdateWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageUncheckedUpdateManyWithoutLotInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    position?: Prisma.IntFieldUpdateOperationsInput | number;
    path?: Prisma.StringFieldUpdateOperationsInput | string;
    thumbPath?: Prisma.StringFieldUpdateOperationsInput | string;
    mimeType?: Prisma.StringFieldUpdateOperationsInput | string;
    size?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type LotImageSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    position?: boolean;
    path?: boolean;
    thumbPath?: boolean;
    mimeType?: boolean;
    size?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotImage"]>;
export type LotImageSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    position?: boolean;
    path?: boolean;
    thumbPath?: boolean;
    mimeType?: boolean;
    size?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotImage"]>;
export type LotImageSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    lotId?: boolean;
    position?: boolean;
    path?: boolean;
    thumbPath?: boolean;
    mimeType?: boolean;
    size?: boolean;
    createdAt?: boolean;
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["lotImage"]>;
export type LotImageSelectScalar = {
    id?: boolean;
    lotId?: boolean;
    position?: boolean;
    path?: boolean;
    thumbPath?: boolean;
    mimeType?: boolean;
    size?: boolean;
    createdAt?: boolean;
};
export type LotImageOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "lotId" | "position" | "path" | "thumbPath" | "mimeType" | "size" | "createdAt", ExtArgs["result"]["lotImage"]>;
export type LotImageInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type LotImageIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type LotImageIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    lot?: boolean | Prisma.LotDefaultArgs<ExtArgs>;
};
export type $LotImagePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "LotImage";
    objects: {
        lot: Prisma.$LotPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        lotId: number;
        position: number;
        path: string;
        thumbPath: string;
        mimeType: string;
        size: number;
        createdAt: Date;
    }, ExtArgs["result"]["lotImage"]>;
    composites: {};
};
export type LotImageGetPayload<S extends boolean | null | undefined | LotImageDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$LotImagePayload, S>;
export type LotImageCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<LotImageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: LotImageCountAggregateInputType | true;
};
export interface LotImageDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['LotImage'];
        meta: {
            name: 'LotImage';
        };
    };
    findUnique<T extends LotImageFindUniqueArgs>(args: Prisma.SelectSubset<T, LotImageFindUniqueArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends LotImageFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, LotImageFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends LotImageFindFirstArgs>(args?: Prisma.SelectSubset<T, LotImageFindFirstArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends LotImageFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, LotImageFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends LotImageFindManyArgs>(args?: Prisma.SelectSubset<T, LotImageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends LotImageCreateArgs>(args: Prisma.SelectSubset<T, LotImageCreateArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends LotImageCreateManyArgs>(args?: Prisma.SelectSubset<T, LotImageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends LotImageCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, LotImageCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends LotImageDeleteArgs>(args: Prisma.SelectSubset<T, LotImageDeleteArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends LotImageUpdateArgs>(args: Prisma.SelectSubset<T, LotImageUpdateArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends LotImageDeleteManyArgs>(args?: Prisma.SelectSubset<T, LotImageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends LotImageUpdateManyArgs>(args: Prisma.SelectSubset<T, LotImageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends LotImageUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, LotImageUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends LotImageUpsertArgs>(args: Prisma.SelectSubset<T, LotImageUpsertArgs<ExtArgs>>): Prisma.Prisma__LotImageClient<runtime.Types.Result.GetResult<Prisma.$LotImagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends LotImageCountArgs>(args?: Prisma.Subset<T, LotImageCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], LotImageCountAggregateOutputType> : number>;
    aggregate<T extends LotImageAggregateArgs>(args: Prisma.Subset<T, LotImageAggregateArgs>): Prisma.PrismaPromise<GetLotImageAggregateType<T>>;
    groupBy<T extends LotImageGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: LotImageGroupByArgs['orderBy'];
    } : {
        orderBy?: LotImageGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, LotImageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLotImageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: LotImageFieldRefs;
}
export interface Prisma__LotImageClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    lot<T extends Prisma.LotDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.LotDefaultArgs<ExtArgs>>): Prisma.Prisma__LotClient<runtime.Types.Result.GetResult<Prisma.$LotPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface LotImageFieldRefs {
    readonly id: Prisma.FieldRef<"LotImage", 'String'>;
    readonly lotId: Prisma.FieldRef<"LotImage", 'Int'>;
    readonly position: Prisma.FieldRef<"LotImage", 'Int'>;
    readonly path: Prisma.FieldRef<"LotImage", 'String'>;
    readonly thumbPath: Prisma.FieldRef<"LotImage", 'String'>;
    readonly mimeType: Prisma.FieldRef<"LotImage", 'String'>;
    readonly size: Prisma.FieldRef<"LotImage", 'Int'>;
    readonly createdAt: Prisma.FieldRef<"LotImage", 'DateTime'>;
}
export type LotImageFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where: Prisma.LotImageWhereUniqueInput;
};
export type LotImageFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where: Prisma.LotImageWhereUniqueInput;
};
export type LotImageFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where?: Prisma.LotImageWhereInput;
    orderBy?: Prisma.LotImageOrderByWithRelationInput | Prisma.LotImageOrderByWithRelationInput[];
    cursor?: Prisma.LotImageWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotImageScalarFieldEnum | Prisma.LotImageScalarFieldEnum[];
};
export type LotImageFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where?: Prisma.LotImageWhereInput;
    orderBy?: Prisma.LotImageOrderByWithRelationInput | Prisma.LotImageOrderByWithRelationInput[];
    cursor?: Prisma.LotImageWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotImageScalarFieldEnum | Prisma.LotImageScalarFieldEnum[];
};
export type LotImageFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where?: Prisma.LotImageWhereInput;
    orderBy?: Prisma.LotImageOrderByWithRelationInput | Prisma.LotImageOrderByWithRelationInput[];
    cursor?: Prisma.LotImageWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.LotImageScalarFieldEnum | Prisma.LotImageScalarFieldEnum[];
};
export type LotImageCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotImageCreateInput, Prisma.LotImageUncheckedCreateInput>;
};
export type LotImageCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.LotImageCreateManyInput | Prisma.LotImageCreateManyInput[];
    skipDuplicates?: boolean;
};
export type LotImageCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    data: Prisma.LotImageCreateManyInput | Prisma.LotImageCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.LotImageIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type LotImageUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotImageUpdateInput, Prisma.LotImageUncheckedUpdateInput>;
    where: Prisma.LotImageWhereUniqueInput;
};
export type LotImageUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.LotImageUpdateManyMutationInput, Prisma.LotImageUncheckedUpdateManyInput>;
    where?: Prisma.LotImageWhereInput;
    limit?: number;
};
export type LotImageUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.LotImageUpdateManyMutationInput, Prisma.LotImageUncheckedUpdateManyInput>;
    where?: Prisma.LotImageWhereInput;
    limit?: number;
    include?: Prisma.LotImageIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type LotImageUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where: Prisma.LotImageWhereUniqueInput;
    create: Prisma.XOR<Prisma.LotImageCreateInput, Prisma.LotImageUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.LotImageUpdateInput, Prisma.LotImageUncheckedUpdateInput>;
};
export type LotImageDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
    where: Prisma.LotImageWhereUniqueInput;
};
export type LotImageDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.LotImageWhereInput;
    limit?: number;
};
export type LotImageDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.LotImageSelect<ExtArgs> | null;
    omit?: Prisma.LotImageOmit<ExtArgs> | null;
    include?: Prisma.LotImageInclude<ExtArgs> | null;
};
