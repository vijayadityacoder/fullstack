const ItemCardSkeleton = () => {
  return (
    <div className="animate-pulse rounded-3xl bg-white shadow-soft overflow-hidden">
      <div className="h-44 w-full bg-slate-200" />

      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 bg-slate-200 rounded"></div>
        <div className="h-3 w-full bg-slate-200 rounded"></div>
        <div className="h-3 w-5/6 bg-slate-200 rounded"></div>

        <div className="flex justify-between pt-4">
          <div className="h-4 w-1/3 bg-slate-200 rounded"></div>
          <div className="h-4 w-1/4 bg-slate-200 rounded"></div>
        </div>

        <div className="mt-3 h-5 w-20 bg-slate-200 rounded-full"></div>
      </div>
    </div>
  );
};

export default ItemCardSkeleton;
