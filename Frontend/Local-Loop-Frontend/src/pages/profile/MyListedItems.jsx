import { useNavigate } from "react-router-dom";
import { FiPlusCircle, FiTrash2 } from "react-icons/fi";

const MyListedItems = ({ userItems, onDeleteItem }) => {
  const navigate = useNavigate();

  return (
    <section className="glass-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">
            My listed items
          </p>
          <h3 className="text-xl font-bold text-slate-900">
            {userItems.length} item{userItems.length === 1 ? "" : "s"}
          </h3>
        </div>
        <button
          className="flex items-center gap-1 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-3 py-1.5 text-sm font-semibold text-brand-purple hover:bg-brand-purple/20 hover:border-brand-purple"
          onClick={() => navigate("/add-item")}
        >
          <FiPlusCircle size={16} />
          List another
        </button>
      </div>

      {userItems.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {userItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm relative"
            >
              <button
                className="absolute top-3 right-3 rounded-full p-1.5 text-red-500 hover:bg-red-50"
                onClick={() => onDeleteItem(item)}
              >
                <FiTrash2 size={14} />
              </button>
              <h4 className="text-base font-semibold text-slate-900 pr-8">
                {item.name}
              </h4>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                {item.description || "No description provided."}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-600">
                  Available
                </span>
                <span>
                  {new Date(
                    item.createdAt || item.created_at || Date.now()
                  ).toLocaleDateString()}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          <p>You haven't listed any items yet.</p>
          <button
            className="mt-3 rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm"
            style={{
              background:
                "linear-gradient(135deg, #f7f4ff 0%, #f2e8ff 50%, #fde7ef 100%)",
            }}
            onClick={() => navigate("/add-item")}
          >
            List your first item
          </button>
        </div>
      )}
    </section>
  );
};

export default MyListedItems;